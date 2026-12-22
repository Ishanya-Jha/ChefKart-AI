import {Router} from 'express';
import {Meal, Notification} from '../models.js';
import {protect,asyncRoute} from '../middleware.js';
const r=Router();r.use(protect);
r.get('/',asyncRoute(async(req,res)=>{const q={user:req.user._id};if(req.query.from&&req.query.to)q.date={$gte:req.query.from,$lte:req.query.to};res.json({meals:await Meal.find(q).populate('recipe','title ingredients nutrition').sort({date:1})});}));
r.post('/', asyncRoute(async (req, res) => {
  const meal = await Meal.create({
    ...req.body,
    user: req.user._id
  });

  await Notification.create({
    user: req.user._id,
    title: 'Meal added to planner',
    message: `${meal.customTitle || 'Your meal'} has been added to your meal plan.`,
    type: 'meal'
  });

  res.status(201).json({ meal });
}));
r.put('/:id',asyncRoute(async(req,res)=>{const x=await Meal.findOneAndUpdate({_id:req.params.id,user:req.user._id},req.body,{new:true}).populate('recipe');if(!x)return res.status(404).json({message:'Not found'});res.json({meal:x});}));
r.delete('/:id',asyncRoute(async(req,res)=>{const x=await Meal.findOneAndDelete({_id:req.params.id,user:req.user._id});if(!x)return res.status(404).json({message:'Not found'});res.json({message:'Deleted'});}));
export default r;
