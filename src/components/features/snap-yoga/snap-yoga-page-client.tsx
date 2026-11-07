"use client";

import { useState, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { performPoseAnalysis, type AnalysisServiceOutput } from '@/app/actions/analyze-pose-action';
import { summarizeFeedback, type SummarizeFeedbackInput, type SummarizeFeedbackOutput } from '@/ai/flows/summarize-feedback';
import { PoseAnalysisCard, getScoreLevel } from './pose-analysis-card';
import { FeedbackSubmissionCard } from './feedback-submission-card';
import { RecommendedVideosCard, type StorageVideo } from './recommended-videos-card';
import { FollowUpPracticeCard } from './follow-up-practice-card';
import { AnalysisLoader } from './analysis-loader';
import { UpgradeSheet } from '@/components/features/upgrade/upgrade-sheet';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, Video, Play, ArrowRight, ArrowLeft, MessageCircle } from "lucide-react";
import { Separator } from '@/components/ui/separator';
import { useAuth, createUserProfileDocument } from '@/contexts/AuthContext';
import { firestore, storage } from '@/lib/firebase/clientApp';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { awardForAnalysis, awardQuietly } from '@/lib/collectibles';
import { ref as storageRef, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { useTheme } from '@/contexts/ThemeContext';
import { Textarea } from '@/components/ui/textarea';
import { TopBarIcons } from '@/components/layout/top-bar-icons';
import { recordPractice } from '@/lib/practice-streak';

const MAX_UPLOAD_BYTES = 150 * 1024 * 1024; // 150MB

function extensionForFile(file: File): string {
  const fromName = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';
  if (fromName) return fromName === 'jpeg' ? 'jpg' : fromName;
  let ext = (file.type.split('/')[1] || 'mp4').toLowerCase();
  if (ext === 'jpeg') ext = 'jpg';
  if (ext === 'quicktime') ext = 'mov';
  return ext;
}

export function SnapYogaPageClient() {
  const { user: currentUser, isGold } = useAuth();
  const { isDark } = useTheme();
  // Light = amethyst on lavender; dark = the original cream/gold on ink.
  const txt = (a: number) => isDark ? `rgba(255,240,215,${a})` : `rgba(50,14,59,${a})`;
  const acc = (a: number) => isDark ? `rgba(193,154,107,${a})` : `rgba(50,14,59,${a})`;
  const TITLE = isDark ? 'rgba(255,240,215,0.92)' : 'rgba(255,248,235,0.96)';
  const TITLE_SH = isDark ? 'none' : '0 1px 3px rgba(70,60,80,0.32)';
  const card = isDark ? 'rgba(255,240,215,0.02)' : 'rgba(255,255,255,0.12)';
  const cardBorder = isDark ? 'rgba(193,154,107,0.18)' : 'rgba(255,255,255,0.40)';
  
  // Wizard State
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [showFullResults, setShowFullResults] = useState(false);
  const [isUpgradeSheetOpen, setIsUpgradeSheetOpen] = useState(false);

  // Local preview URL (object URL) for the selected media; the raw File is what we upload.
  const [videoDataUri, setVideoDataUri] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mediaKind, setMediaKind] = useState<'video' | 'image'>('video');
  const [videoFileName, setVideoFileName] = useState<string | null>(null);
  const [userNotes, setUserNotes] = useState<string>("");
  const [analysisResult, setAnalysisResult] = useState<AnalysisServiceOutput | null>(null);
  const [summaryResult, setSummaryResult] = useState<SummarizeFeedbackOutput | null>(null);
  const [recommendedVideos, setRecommendedVideos] = useState<StorageVideo[]>([]);
  
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      toast({
        title: "Invalid File Type",
        description: "Please select a video or image file.",
        variant: "destructive",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      toast({
        title: "File Too Large",
        description: "Please choose a file under 150MB.",
        variant: "destructive",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Use an object URL for preview so we never load a 150MB file into memory as base64.
    if (videoDataUri) URL.revokeObjectURL(videoDataUri);
    const previewUrl = URL.createObjectURL(file);
    setVideoDataUri(previewUrl);
    setSelectedFile(file);
    setMediaKind(isImage ? 'image' : 'video');
    setVideoFileName(file.name);
    setCurrentStep(2);
  };

  const uploadToStorage = (
    file: File,
    userId: string
  ): Promise<{ objectPath: string; mediaUrl: string }> => {
    const extension = extensionForFile(file);
    const objectPath = `user-media/${userId}/${uuidv4()}.${extension}`;
    const fileRef = storageRef(storage, objectPath);
    const task = uploadBytesResumable(fileRef, file, {
      contentType: file.type || undefined,
      customMetadata: {
        userId,
        userNotes: userNotes || '',
        uploadedAt: new Date().toISOString(),
      },
    });

    return new Promise((resolve, reject) => {
      task.on(
        'state_changed',
        (snapshot) => {
          const pct = snapshot.totalBytes
            ? Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
            : 0;
          setUploadProgress(pct);
        },
        (err) => reject(err),
        async () => {
          try {
            const mediaUrl = await getDownloadURL(task.snapshot.ref);
            resolve({ objectPath, mediaUrl });
          } catch (err) {
            reject(err);
          }
        }
      );
    });
  };

  const handleStartAnalysis = async () => {
    if (!currentUser || !selectedFile) {
        toast({
            title: "Error",
            description: "Missing media or authentication.",
            variant: "destructive",
        });
        return;
    }

    setAnalysisResult(null); 
    setSummaryResult(null); 
    setRecommendedVideos([]);
    setError(null);
    setUploadProgress(0);
    setIsUploading(true);

    try {
      // 1. Upload media directly to Firebase Storage (bypasses Vercel body limit).
      const { objectPath, mediaUrl } = await uploadToStorage(selectedFile, currentUser.uid);

      setIsUploading(false);
      setIsLoadingAnalysis(true);
      setIsLoadingRecommendations(true);

      // 2. Ask the server action to run analysis using the storage path only.
      const result = await performPoseAnalysis({ 
          userId: currentUser.uid,
          objectPath,
          mediaUrl,
          mimeType: selectedFile.type || 'video/mp4',
          userNotes: userNotes,
      });
      
      if (result.videoUrl) {
          if (videoDataUri) URL.revokeObjectURL(videoDataUri);
          setVideoDataUri(result.videoUrl);
      }
      
      setAnalysisResult(result);

      try {
        const analysisDataToSave = {
          videoFileName: videoFileName,
          userNotes: userNotes || null,
          ...result,
          createdAt: serverTimestamp(),
        };
        const userAnalysesCollectionRef = collection(firestore, 'users', currentUser.uid, 'poseAnalyses');
        await addDoc(userAnalysesCollectionRef, analysisDataToSave);
        // Stamp the day and move the streak on. Separately caught: a failed
        // streak write must not look like a failed analysis.
        try { await recordPractice(currentUser); }
        catch (streakError) { console.error('Could not record the practice streak:', streakError); }
        // Same reasoning for collectibles: the Insight Block, and the wheel,
        // socks and towel when this analysis qualifies.
        try { await awardForAnalysis(currentUser.uid, result.score); }
        catch (awardError) { console.error('Could not award collectibles for the analysis:', awardError); }
      } catch (saveError: any) {
        console.error("Error saving analysis to Firestore:", saveError);
      }

      setIsLoadingRecommendations(false);
      // Stay on the loader — AnalysisLoader animates the score reveal, then
      // calls onComplete (handleRevealComplete) to advance to step 3.

    } catch (e: any) {
      console.error("Error analyzing pose:", e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred during analysis.";
      setError(`Failed to analyze pose: ${errorMessage}`);
      toast({
        title: "Analysis Failed",
        description: `${errorMessage}`,
        variant: "destructive",
      });
      setIsUploading(false);
      setIsLoadingRecommendations(false);
      setIsLoadingAnalysis(false); // hide the loader on failure
    }
  };

  // Called by AnalysisLoader once the score-reveal animation has settled.
  const handleRevealComplete = () => {
    setCurrentStep(3);
    setIsLoadingAnalysis(false);
  };

  const handleFeedbackSubmit = async (feedback: string) => {
    setError(null);
    setIsLoadingSummary(true);
    setSummaryResult(null);

    try {
      const input: SummarizeFeedbackInput = { feedback };
      const result = await summarizeFeedback(input);
      setSummaryResult(result);
      // Meditation Cushion — awarded for giving feedback on an analysis.
      if (currentUser) awardQuietly(currentUser.uid, 'feedback_bolster');
      toast({
        title: "Feedback Submitted",
        description: "Thank you! Your feedback has been summarized.",
      });
    } catch (e: any) {
      console.error("Error summarizing feedback:", e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred while submitting feedback.";
      setError(`Failed to submit feedback: ${errorMessage}`);
      toast({
        title: "Feedback Submission Failed",
        description: `${errorMessage}`,
        variant: "destructive",
      });
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const handleFollowUpTap = () => {
    if (isGold) {
      console.log("Gold member access: playing follow-up video...");
      toast({
        title: "Starting Practice",
        description: "Your guided hip opening flow is starting.",
      });
    } else {
      setIsUpgradeSheetOpen(true);
    }
  };

  const handleMockUpgrade = async () => {
    if (!currentUser) return;
    try {
      await createUserProfileDocument(currentUser, { membershipTier: 'gold' });
      setIsUpgradeSheetOpen(false);
      toast({
        title: "Welcome to Gold! ♛",
        description: "Your unlimited access is now active.",
      });
    } catch (e) {
      console.error("Failed to upgrade:", e);
      toast({
        title: "Upgrade Failed",
        description: "Could not complete the mock upgrade. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    if (videoDataUri && videoDataUri.startsWith('blob:')) URL.revokeObjectURL(videoDataUri);
    setVideoDataUri(null);
    setSelectedFile(null);
    setMediaKind('video');
    setVideoFileName(null);
    setUserNotes("");
    setAnalysisResult(null);
    setSummaryResult(null);
    setShowFullResults(false);
    setUploadProgress(0);
    setCurrentStep(1);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div style={{ padding: '16px 14px', display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 12rem)' }}>
        {/* Kept inside the padded block: as a sibling under space-y-6 this style
            tag counted as a row and pushed the top bar 24px below every other
            page's. */}
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&display=swap');`}</style>
        <TopBarIcons />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          {currentStep > 1 && !isLoadingAnalysis ? (
            <button
              onClick={() => setCurrentStep((s) => (s - 1) as 1 | 2 | 3)}
              aria-label="Go back"
              style={{
                width: 44, height: 44, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isDark ? 'rgba(0,0,0,0.30)' : '#320E3B',
                border: `0.5px solid ${isDark ? 'rgba(255,255,255,0.20)' : 'rgba(50,14,59,0.40)'}`,
                color: isDark ? 'rgba(255,255,255,0.92)' : 'rgba(255,248,235,0.95)',
                cursor: 'pointer', backdropFilter: 'blur(4px)', boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
              }}
            ><ArrowLeft className="w-5 h-5" /></button>
          ) : <span />}
        </div>

        <div style={{ display: 'flex', gap: 5, marginBottom: 24 }}>
          {[1, 2, 3].map((seg) => (
            <div key={seg} style={{ flex: 1, height: 3, borderRadius: 2, background: currentStep >= seg ? acc(0.85) : txt(0.12) }} />
          ))}
        </div>

        {isUploading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-16 animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: acc(0.12) }}>
              <Video style={{ color: acc(0.85) }} className="w-8 h-8" />
            </div>
            <p style={{ fontSize: 13, fontWeight: 500, color: txt(0.85) }}>Uploading your {mediaKind}…</p>
            <div style={{ width: '80%', maxWidth: 320, height: 6, borderRadius: 999, background: txt(0.12), overflow: 'hidden' }}>
              <div style={{ width: `${uploadProgress}%`, height: '100%', background: acc(0.85), transition: 'width 0.2s ease' }} />
            </div>
            <p style={{ fontSize: 11, color: txt(0.42) }}>{uploadProgress}%</p>
          </div>
        ) : isLoadingAnalysis ? (
          <AnalysisLoader
            score={analysisResult ? Math.round(analysisResult.score) : null}
            onComplete={handleRevealComplete}
          />
        ) : (
          <div className="flex-1">
            {currentStep === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <p style={{ fontSize: 9, letterSpacing: '0.25em', textTransform: 'uppercase', color: acc(0.55), fontWeight: 500 }}>Step 1 of 3</p>
                  <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 20, fontWeight: 600, color: TITLE, textShadow: TITLE_SH, marginTop: 4 }}>Upload Your Practice</h2>
                  <p style={{ fontSize: 10, fontStyle: 'italic', color: txt(0.42), marginTop: 2 }}>Record or select a video or photo of your yoga pose for AI analysis.</p>
                </div>

                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: `1px dashed ${acc(0.35)}`,
                    borderRadius: 18,
                    background: card,
                    minHeight: '240px'
                  }}
                  className="flex flex-col items-center justify-center p-8 cursor-pointer hover:opacity-90 transition-opacity text-center group"
                >
                  <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110" style={{ background: acc(0.12) }}>
                    <Video style={{ color: acc(0.85) }} className="w-8 h-8" />
                  </div>
                  <p className="font-medium mb-1 text-[#320E3B]/85 dark:text-white/80">Tap to upload a video or photo of your practice</p>
                  <p className="text-xs text-[#320E3B]/55 dark:text-white/40">MP4, MOV, JPG, PNG · Max 150MB</p>

                  <div className="mt-6">
                    <span style={{ color: isDark ? 'rgba(193,154,107,0.92)' : 'rgba(255,248,235,0.95)', background: isDark ? 'rgba(193,154,107,0.12)' : '#320E3B', border: `0.5px solid ${acc(0.40)}`, borderRadius: 999, padding: '8px 24px', fontSize: 13, fontWeight: 500 }}>
                      Choose File
                    </span>
                  </div>
                  
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="video/*,image/*"
                    className="hidden"
                  />
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                <div>
                  <p style={{ fontSize: 9, letterSpacing: '0.25em', textTransform: 'uppercase', color: acc(0.55), fontWeight: 500 }}>Step 2 of 3</p>
                  <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 20, fontWeight: 600, color: TITLE, textShadow: TITLE_SH, marginTop: 4 }}>Review & Add Context</h2>
                  <p style={{ fontSize: 10, fontStyle: 'italic', color: txt(0.42), marginTop: 2 }}>Confirm your {mediaKind} and add any notes before analysis.</p>
                </div>

                {videoDataUri && (
                  <div style={{ height: '150px', borderRadius: 16, border: `0.5px solid ${cardBorder}`, overflow: 'hidden', background: 'black' }}>
                    {mediaKind === 'image' ? (
                      <img src={videoDataUri} alt="Selected pose" className="w-full h-full object-contain" />
                    ) : (
                      <video src={videoDataUri} controls className="w-full h-full object-contain" />
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <label style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: acc(0.55), fontWeight: 600 }}>ADDITIONAL CONTEXT (OPTIONAL)</label>
                  <Textarea
                    value={userNotes}
                    onChange={(e) => setUserNotes(e.target.value)}
                    placeholder="E.g., I'm feeling stiffness in my hamstrings..."
                    style={{
                      border: `0.5px solid ${isDark ? 'rgba(193,154,107,0.14)' : 'rgba(255,255,255,0.40)'}`,
                      background: isDark ? 'rgba(255,240,215,0.02)' : 'rgba(255,255,255,0.12)',
                      minHeight: '120px'
                    }}
                    className="rounded-xl text-[#320E3B] dark:text-white placeholder:text-[#320E3B]/50 dark:placeholder:text-[rgba(255,240,215,0.30)]"
                  />
                </div>

                <div className="flex items-center justify-end gap-4">
                  <span style={{ color: isDark ? 'rgba(255,240,215,0.90)' : '#320E3B', fontSize: 15, fontWeight: 600 }}>Analyze Pose</span>
                  <button
                    onClick={handleStartAnalysis}
                    disabled={isLoadingAnalysis || isUploading}
                    aria-label="Analyze pose"
                    style={{ color: isDark ? 'rgba(25,16,8,0.95)' : 'rgba(255,248,235,0.95)', background: isDark ? 'rgba(193,154,107,0.85)' : '#320E3B', border: `0.5px solid ${isDark ? 'rgba(255,255,255,0.20)' : acc(0.40)}`, width: 48, height: 48, borderRadius: 999 }}
                    className="inline-flex items-center justify-center transition-all active:scale-95 disabled:opacity-50"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                <div>
                  <p style={{ fontSize: 9, letterSpacing: '0.25em', textTransform: 'uppercase', color: acc(0.55), fontWeight: 500 }}>Step 3 of 3 · Results</p>
                  <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 20, fontWeight: 600, color: TITLE, textShadow: TITLE_SH, marginTop: 4 }}>Your Analysis</h2>
                </div>

                {analysisResult && (
                  <>
                    {/* Score Summary */}
                    <div className="flex flex-col items-center justify-center py-6">
                      {(() => {
                        const score = Math.round(analysisResult.score);
                        const level = getScoreLevel(score);
                        const offset = 251 - (251 * score / 100);
                        return (
                          <>
                            <svg width="96" height="96" viewBox="0 0 100 100">
                              <circle cx="50" cy="50" r="40" fill="none" stroke={txt(0.08)} strokeWidth="8"/>
                              <circle cx="50" cy="50" r="40" fill="none" stroke={level.color} strokeWidth="8"
                                strokeDasharray="251" strokeDashoffset={offset} strokeLinecap="round"
                                transform="rotate(-90 50 50)"/>
                              <text x="50" y="55" textAnchor="middle" fontSize="22" fontWeight="700" fill={txt(0.92)} fontFamily="Cormorant Garamond, serif">{score}</text>
                            </svg>
                            <p style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 18, fontWeight: 600, fontStyle: 'italic', color: level.color, marginTop: 8 }}>{level.label}</p>
                          </>
                        );
                      })()}
                    </div>

                    {/* Identified Pose Summary Card */}
                    <div style={{ borderRadius: 16, border: `0.5px solid ${cardBorder}`, background: card, padding: 20 }} className="text-center">
                      <p style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: acc(0.55), fontWeight: 600 }}>Identified Pose</p>
                      <h3 style={{ fontSize: 24, fontWeight: 700, color: txt(0.92), marginTop: 4 }}>{analysisResult.identifiedPose}</h3>
                      <p style={{ fontSize: 12, color: txt(0.40), marginTop: 12 }}>Does this correctly identify your pose?</p>
                      <div className="flex justify-center gap-3 mt-4">
                        <button style={{ borderRadius: 99, border: `0.5px solid ${acc(0.40)}`, padding: '6px 20px', fontSize: 12, color: acc(0.92), background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(50,14,59,0.08)' }} className="transition-colors">Yes</button>
                        <button style={{ borderRadius: 99, border: `0.5px solid ${acc(0.40)}`, padding: '6px 20px', fontSize: 12, color: acc(0.92), background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(50,14,59,0.08)' }} className="transition-colors">No</button>
                      </div>
                    </div>

                    {/* View Full Feedback Trigger */}
                    <div className="flex items-center justify-center gap-3">
                      <span style={{ color: acc(0.92), fontSize: 13, fontWeight: 500 }}>{showFullResults ? "Hide Full Report" : "View Full Feedback"}</span>
                      <button
                        onClick={() => setShowFullResults(!showFullResults)}
                        aria-label={showFullResults ? "Hide full report" : "View full feedback"}
                        style={{ color: acc(0.92), background: isDark ? 'rgba(193,154,107,0.12)' : 'rgba(50,14,59,0.08)', border: `0.5px solid ${acc(0.40)}`, width: 40, height: 40, borderRadius: 999 }}
                        className="inline-flex items-center justify-center transition-all shrink-0"
                      >
                        <ArrowRight className="w-4 h-4" style={{ transform: showFullResults ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s ease' }} />
                      </button>
                    </div>

                    {showFullResults && (
                      <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                        <PoseAnalysisCard
                          videoDataUri={videoDataUri}
                          videoFileName={videoFileName}
                          userNotes={userNotes}
                          analysis={analysisResult}
                          isLoading={isLoadingAnalysis}
                        />
                      </div>
                    )}

                    <Separator className="bg-[#320E3B]/15 dark:bg-white/10 my-8" />
                    
                    <FeedbackSubmissionCard
                      onFeedbackSubmit={handleFeedbackSubmit}
                      isLoading={isLoadingSummary}
                      summary={summaryResult}
                      isAnalysisDone={!!analysisResult && analysisResult.feedback !== "Analysis failed. Please try again."}
                    />
                    
                    <Separator className="bg-[#320E3B]/15 dark:bg-white/10 my-8" />

                    <FollowUpPracticeCard onTap={handleFollowUpTap} />
                    
                    <Separator className="bg-[#320E3B]/15 dark:bg-white/10 my-8" />
                    
                    <RecommendedVideosCard videos={[]} isLoading={isLoadingRecommendations} />

                    <button 
                      onClick={handleReset}
                      className="text-[#320E3B]/55 dark:text-white/40 hover:text-[#320E3B]/80 dark:hover:text-white/60 text-xs italic w-full text-center mt-8 pb-12 transition-colors"
                    >
                      Analyze another pose
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Upgrade Gating Sheet */}
      <UpgradeSheet 
        isOpen={isUpgradeSheetOpen} 
        onClose={() => setIsUpgradeSheetOpen(false)}
        onUpgrade={handleMockUpgrade}
      />

      {error && (
        <Alert variant="destructive" className="shadow-md mx-4">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
