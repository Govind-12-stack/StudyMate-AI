import { getFirebaseAdmin } from '../config/firebase.js';
export async function protect(req,res,next){
  try{
    const header=req.headers.authorization||'';
    if(!header.startsWith('Bearer '))return res.status(401).json({message:'Authentication token required'});
    const decoded=await getFirebaseAdmin().auth().verifyIdToken(header.slice(7));
    req.user={uid:decoded.uid,email:decoded.email||''};next();
  }catch(error){return res.status(401).json({message:'Invalid or expired authentication token'});}
}
