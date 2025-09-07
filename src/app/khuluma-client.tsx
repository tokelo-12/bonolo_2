'use client';

import { useState, useTransition } from 'react';
import { useAudioRecorder } from '@/hooks/use-audio-recorder';
import { useToast } from '@/hooks/use-toast';

import { detectUserLanguage } from '@/ai/flows/detect-user-language';
import { transcribeUserSpeech } from '@/ai/flows/transcribe-user-speech';
import { analyzeUserIssue } from '@/ai/flows/analyze-user-issue';
import { generateResponseInDetectedLanguage } from '@/ai/flows/generate-response-in-detected-language';
import { convertResponseToSpeech } from '@/ai/flows/convert-response-to-speech';
import { knowledgeBase, type IssueCategory } from '@/lib/knowledge-base';
import { CategoryIcons, TelkomLogo, AiIcon } from '@/components/icons';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Mic, MicOff, Loader2, Circle, CheckCircle, RotateCcw, AlertCircle, Play, Podcast } from 'lucide-react';

type Status = 'idle' | 'recording' | 'processing' | 'success' | 'error';

const processSteps = [
  'Detecting language',
  'Transcribing speech',
  'Analyzing request',
  'Finding a solution',
  'Generating response',
  'Creating audio',
];

export function KhulumaClient() {
  const [status, setStatus] = useState<Status>('idle');
  const [currentStep, setCurrentStep] = useState(-1);
  const [transcription, setTranscription] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [detectedLanguage, setDetectedLanguage] = useState('');
  const [issueCategory, setIssueCategory] = useState<IssueCategory | ''>('');
  const [errorMessage, setErrorMessage] = useState('');

  const [isPending, startTransition] = useTransition();
  const { isRecording, recordingTime, startRecording, stopRecording } = useAudioRecorder();
  const { toast } = useToast();

  const handleRecordClick = async () => {
    if (isRecording) {
      setStatus('processing');
      const audioDataUri = await stopRecording();
      if (audioDataUri) {
        startTransition(() => processAudio(audioDataUri));
      }
    } else {
      try {
        await startRecording();
        setStatus('recording');
        resetState();
      } catch (error: any) {
        setStatus('error');
        setErrorMessage(error.message);
        toast({
          variant: 'destructive',
          title: 'Recording Error',
          description: error.message,
        });
      }
    }
  };
  
  const playResponse = () => {
    const audio = new Audio(audioUrl);
    audio.play();
  }

  const processAudio = async (audioDataUri: string) => {
    try {
      setCurrentStep(0); // Detecting language
      const { language } = await detectUserLanguage({ audioDataUri });
      setDetectedLanguage(language);

      setCurrentStep(1); // Transcribing
      const { transcription } = await transcribeUserSpeech({ audioDataUri });
      setTranscription(transcription);

      setCurrentStep(2); // Analyzing
      const { category } = await analyzeUserIssue({ query: transcription });
      setIssueCategory(category);

      setCurrentStep(3); // Finding solution
      const solution = knowledgeBase.get(category) || 'Could not find a specific solution, but our team can help.';

      setCurrentStep(4); // Generating response
      const { response } = await generateResponseInDetectedLanguage({ query: transcription, detectedLanguage: language, solution });
      setAiResponse(response);

      setCurrentStep(5); // Creating audio
      const { media } = await convertResponseToSpeech(response);
      setAudioUrl(media);

      setCurrentStep(6);
      setStatus('success');
    } catch (error: any) {
      console.error('AI processing failed:', error);
      const friendlyMessage = 'An unexpected error occurred. Please try again.';
      setErrorMessage(friendlyMessage);
      setStatus('error');
      toast({
        variant: 'destructive',
        title: 'Processing Error',
        description: friendlyMessage,
      });
    }
  };
  
  const resetState = () => {
    setStatus('idle');
    setTranscription('');
    setAiResponse('');
    setAudioUrl('');
    setDetectedLanguage('');
    setIssueCategory('');
    setErrorMessage('');
    setCurrentStep(-1);
  };
  
  const CategoryIcon = issueCategory ? CategoryIcons[issueCategory] : null;

  return (
    <Card className="w-full max-w-2xl shadow-2xl">
      <CardHeader className="text-center items-center">
        <TelkomLogo className="mb-2" />
        <div className="flex items-center gap-2">
          <AiIcon />
          <CardTitle className="text-3xl font-bold font-headline">Bonolo</CardTitle>
        </div>
        <CardDescription>Your AI-powered Telkom support assistant.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-8 px-8">
        <div className="relative flex flex-col items-center justify-center gap-4">
          <Button
            onClick={handleRecordClick}
            disabled={isPending}
            size="icon"
            className={cn(
              'h-32 w-32 rounded-full transition-all duration-300 ease-in-out',
              isRecording ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary hover:bg-primary/90',
              status === 'idle' && 'animate-pulsate'
            )}
          >
            {isRecording ? <MicOff className="h-12 w-12" /> : <Mic className="h-12 w-12" />}
          </Button>
          <div className="h-6 text-center">
            {isRecording && <p className="text-lg font-medium tabular-nums">Recording... {String(Math.floor(recordingTime / 60)).padStart(2, '0')}:{String(recordingTime % 60).padStart(2, '0')}</p>}
            {status === 'idle' && (
              <p className="flex items-center gap-2 text-muted-foreground">
                <Podcast className="h-5 w-5" />
                Press the button and speak
              </p>
            )}
          </div>
        </div>

        {isPending && (
          <div className="w-full space-y-3">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
            <ul className="space-y-2 text-sm text-muted-foreground">
              {processSteps.map((step, index) => (
                <li key={step} className="flex items-center gap-3">
                  {index < currentStep && <CheckCircle className="h-5 w-5 text-green-500" />}
                  {index === currentStep && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
                  {index > currentStep && <Circle className="h-5 w-5 text-border" />}
                  <span className={cn(index === currentStep && 'font-semibold text-foreground')}>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {status === 'error' && (
           <Alert variant="destructive" className="w-full">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        {status === 'success' && (
          <div className="w-full space-y-4 rounded-lg border bg-card p-4 text-card-foreground">
            <h3 className="text-xl font-semibold text-center">Here's your response</h3>
            <div className="flex flex-wrap items-center justify-center gap-4">
                <Badge variant="secondary">Language: {detectedLanguage}</Badge>
                {CategoryIcon && issueCategory && (
                  <Badge variant="secondary" className="flex items-center gap-2">
                    <CategoryIcon className="h-4 w-4" />
                    {issueCategory}
                  </Badge>
                )}
            </div>
            
            <div className="space-y-2">
                <p className="font-semibold text-muted-foreground">You said:</p>
                <p className="italic">"{transcription}"</p>
            </div>
            
            <div className="space-y-2 rounded-md bg-accent/20 p-3">
                <p className="font-semibold text-primary">AI Response:</p>
                <p>{aiResponse}</p>
            </div>
            
            {audioUrl && (
              <div className="flex flex-col items-center gap-2">
                <audio src={audioUrl} controls autoPlay className="w-full" />
              </div>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="justify-center">
        {(status === 'success' || status === 'error') && !isPending && (
            <Button variant="outline" onClick={resetState}>
                <RotateCcw className="mr-2 h-4 w-4" /> Start Over
            </Button>
        )}
      </CardFooter>
    </Card>
  );
}
