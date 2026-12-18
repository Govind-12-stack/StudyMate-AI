import { generateText } from './gemini.js';
import { z } from 'zod';
const PlanSchema=z.object({dailyTarget:z.number().positive(),schedule:z.array(z.object({subject:z.string(),topic:z.string(),duration:z.number().positive(),activity:z.string(),priority:z.enum(['High','Medium','Low'])})),recommendations:z.array(z.string())});
export async function createPlan(input){
 const prompt=`You are a realistic study planner. Return ONLY valid JSON matching {"dailyTarget":number,"schedule":[{"subject":string,"topic":string,"duration":number,"activity":string,"priority":"High"|"Medium"|"Low"}],"recommendations":[string]}. Duration is minutes. Total schedule minutes must not exceed ${input.availableHours*60}. Include breaks by leaving gaps; never claim unsupported exam syllabus facts. Student data: ${JSON.stringify(input)}.`;
 const raw=await generateText(prompt);const clean=raw.replace(/```json|```/g,'').trim();const parsed=PlanSchema.parse(JSON.parse(clean));
 const max=input.availableHours*60;if(parsed.schedule.reduce((a,x)=>a+x.duration,0)>max)throw new Error('AI plan exceeded available study time; please regenerate.');
 if(parsed.dailyTarget>input.availableHours)parsed.dailyTarget=input.availableHours;
 return parsed;
}
