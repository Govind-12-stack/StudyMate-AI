import { ChromaClient } from 'chromadb';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { Document } from '@langchain/core/documents';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { Chroma } from '@langchain/community/vectorstores/chroma';
import { generateText } from '../ai/gemini.js';
import fs from 'fs/promises';
import pdf from 'pdf-parse';
const collectionName='studymate_materials';
function embeddings(){if(!process.env.GEMINI_API_KEY)throw new Error('GEMINI_API_KEY is not configured');return new GoogleGenerativeAIEmbeddings({apiKey:process.env.GEMINI_API_KEY,model:'text-embedding-004'});}
export async function ingestMaterial({path,exam,subject,chapter,uid,filename}){
 let text='';
 if(filename.toLowerCase().endsWith('.pdf')){const parsed=await pdf(await fs.readFile(path));text=parsed.text;}
 else text=await fs.readFile(path,'utf8');
 if(!text.trim())throw new Error('No readable text found in uploaded document');
 const splitter=new RecursiveCharacterTextSplitter({chunkSize:900,chunkOverlap:150});
 const docs=await splitter.createDocuments([text],[{exam,subject,chapter,sourceDocument:filename,uid}]);
 const vectorStore=await Chroma.fromDocuments(docs,embeddings(),{collectionName,url:process.env.CHROMA_URL||'http://localhost:8000'});
 return {chunkCount:docs.length,vectorStore};
}
export async function answerFromMaterials({question,exam,uid}){
 const store=await Chroma.fromExistingCollection(embeddings(),{collectionName,url:process.env.CHROMA_URL||'http://localhost:8000'});
 const docs=await store.similaritySearch(question,5,{exam});
 const context=docs.filter(d=>d.metadata.uid===uid);
 if(!context.length)return {answer:'I could not find relevant information in your uploaded study materials. Please add a trusted syllabus or notes document.',sources:[]};
 const excerpts=context.map((d,i)=>`[${i+1}] ${d.pageContent} (Source: ${d.metadata.sourceDocument||'Uploaded material'}, chapter: ${d.metadata.chapter||'not specified'})`).join('\n\n');
 const answer=await generateText(`Answer only using the source excerpts below. If they do not support an answer, say so. Cite source numbers like [1].\n${excerpts}\nQuestion: ${question}`);
 return {answer,sources:[...new Set(context.map(d=>d.metadata.sourceDocument||'Uploaded material'))]};
}
