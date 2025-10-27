import type { AnalyzeSkinImageOutput } from '@/ai/flows/analyze-skin-image';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { clinicIcons, getIssueIcon, getSkinTypeIcon, routineIcons } from './skin-icons';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Terminal } from 'lucide-react';

type ResultsDisplayProps = {
  analysis: AnalyzeSkinImageOutput;
};

export function ResultsDisplay({ analysis }: ResultsDisplayProps) {
  const SkinTypeIcon = getSkinTypeIcon(analysis.skin_type);
  const healthScore = parseInt(analysis.skin_health_score, 10);

  return (
    <Tabs defaultValue="summary" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="summary">Summary</TabsTrigger>
        <TabsTrigger value="routine">Routine</TabsTrigger>
        <TabsTrigger value="clinics">Clinics</TabsTrigger>
      </TabsList>

      <TabsContent value="summary" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle>Analysis Summary</CardTitle>
            <CardDescription>
              Here is the AI-powered analysis of your skin.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="flex flex-col items-center space-y-2 rounded-lg border p-4">
                <p className="text-sm font-medium text-muted-foreground">Skin Type</p>
                <SkinTypeIcon className="h-8 w-8 text-primary" />
                <p className="text-lg font-semibold capitalize">{analysis.skin_type}</p>
              </div>
              <div className="flex flex-col items-center space-y-2 rounded-lg border p-4">
                <p className="text-sm font-medium text-muted-foreground">Health Score</p>
                 <p className="text-2xl font-bold text-primary">{healthScore}/10</p>
                <Progress value={healthScore * 10} className="h-2 w-full" />
              </div>
            </div>

            <div>
              <h3 className="mb-2 font-semibold">Detected Issues</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.detected_issues.map((issue) => {
                  const Icon = getIssueIcon(issue);
                  return (
                    <Badge key={issue} variant="secondary" className="flex items-center gap-2 py-1 px-3">
                      <Icon className="h-4 w-4" />
                      <span className="capitalize">{issue}</span>
                    </Badge>
                  );
                })}
              </div>
            </div>

            <Alert>
              <Terminal className="h-4 w-4" />
              <AlertTitle>AI Explanation</AlertTitle>
              <AlertDescription>
                {analysis.explanation}
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="routine" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle>Your Personalized Routine</CardTitle>
            <CardDescription>
              Follow these steps and recommendations for healthier skin.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible defaultValue="morning">
              <AccordionItem value="morning">
                <AccordionTrigger className="text-lg font-medium">
                  <routineIcons.morning className="mr-2 h-5 w-5 text-primary" /> Morning Routine
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc space-y-2 pl-6">
                    {analysis.morning_routine.map((step, i) => <li key={`morning-${i}`}>{step}</li>)}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="night">
                <AccordionTrigger className="text-lg font-medium">
                  <routineIcons.night className="mr-2 h-5 w-5 text-primary" /> Night Routine
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc space-y-2 pl-6">
                    {analysis.night_routine.map((step, i) => <li key={`night-${i}`}>{step}</li>)}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="ingredients">
                <AccordionTrigger className="text-lg font-medium">
                   <routineIcons.ingredients className="mr-2 h-5 w-5 text-primary" /> Recommended Ingredients
                </AccordionTrigger>
                <AccordionContent>
                   <ul className="list-disc space-y-2 pl-6">
                    {analysis.recommended_ingredients.map((item, i) => <li key={`ingredient-${i}`}>{item}</li>)}
                  </ul>
                </AccordionContent>
              </AccordionItem>
               <AccordionItem value="tips">
                <AccordionTrigger className="text-lg font-medium">
                  <routineIcons.tips className="mr-2 h-5 w-5 text-primary" /> Lifestyle Tips
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc space-y-2 pl-6">
                    {analysis.lifestyle_tips.map((tip, i) => <li key={`tip-${i}`}>{tip}</li>)}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      </TabsContent>
      
      <TabsContent value="clinics" className="mt-4">
        <Card>
           <CardHeader>
            <CardTitle>Nearby Clinics</CardTitle>
            <CardDescription>
              Recommended dermatology clinics based on your location.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {analysis.nearby_hospitals && analysis.nearby_hospitals.length > 0 ? (
               analysis.nearby_hospitals.map((clinic, i) => (
                 <Card key={i} className="bg-background">
                   <CardHeader>
                     <CardTitle className="flex items-center gap-2 text-lg">
                       <clinicIcons.name className="h-5 w-5 text-primary" />
                       {clinic.name}
                     </CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        <clinicIcons.address className="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                        <span>{clinic.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <clinicIcons.contact className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                        <span>{clinic.contact || 'Not available'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <clinicIcons.rating className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                        <span>{clinic.rating} ({clinic.distance})</span>
                      </div>
                   </CardContent>
                 </Card>
               ))
            ) : (
              <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>No Clinics Found</AlertTitle>
                <AlertDescription>
                  We couldn't find nearby clinics. Please provide a location to see recommendations.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
