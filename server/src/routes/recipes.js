import {Router} from 'express';
import {Recipe, Notification} from '../models.js';
import {protect,asyncRoute} from '../middleware.js';
const r=Router();r.use(protect);
r.get('/',asyncRoute(async(req,res)=>{const q={user:req.user._id};if(req.query.search)q.title={$regex:String(req.query.search),$options:'i'};res.json({recipes:await Recipe.find(q).sort({createdAt:-1})});}));
r.post('/', asyncRoute(async (req, res) => {
  const recipe = await Recipe.create({
    ...req.body,
    user: req.user._id
  });

  await Notification.create({
    user: req.user._id,
    title: 'Recipe saved',
    message: `${recipe.title} has been added to your recipe collection.`,
    type: 'recipe'
  });

  res.status(201).json({ recipe });
}));
r.get('/:id',asyncRoute(async(req,res)=>{const x=await Recipe.findOne({_id:req.params.id,user:req.user._id});if(!x)return res.status(404).json({message:'Not found'});res.json({recipe:x});}));
r.put('/:id',asyncRoute(async(req,res)=>{const x=await Recipe.findOneAndUpdate({_id:req.params.id,user:req.user._id},req.body,{new:true,runValidators:true});if(!x)return res.status(404).json({message:'Not found'});res.json({recipe:x});}));
r.delete('/:id',asyncRoute(async(req,res)=>{const x=await Recipe.findOneAndDelete({_id:req.params.id,user:req.user._id});if(!x)return res.status(404).json({message:'Not found'});res.json({message:'Deleted'});}));
export default r;
