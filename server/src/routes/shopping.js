
import { Router } from 'express';
import { ShoppingList, Meal, Notification } from '../models.js';
import { protect, asyncRoute } from '../middleware.js';

const r = Router();
r.use(protect);

// Get shopping lists
r.get('/', asyncRoute(async (req, res) => {
  res.json({
    lists: await ShoppingList.find({
      user: req.user._id
    }).sort({ updatedAt: -1 })
  });
}));

// Create shopping list
r.post('/', asyncRoute(async (req, res) => {
  const list = await ShoppingList.create({
    ...req.body,
    user: req.user._id
  });

  await Notification.create({
    user: req.user._id,
    title: 'Shopping list created',
    message: `${list.title || 'Your shopping list'} is ready.`,
    type: 'shopping'
  });

  res.status(201).json({ list });
}));

// Update shopping list
r.put('/:id', asyncRoute(async (req, res) => {
  const x = await ShoppingList.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true }
  );

  if (!x) return res.status(404).json({ message: 'Not found' });

  res.json({ list: x });
}));

// Generate shopping list from meal plan
r.post('/from-meals', asyncRoute(async (req, res) => {
  const meals = await Meal.find({
    user: req.user._id
  }).populate('recipe');

  const map = new Map();

  for (const meal of meals) {
    for (const ingredient of meal.recipe?.ingredients || []) {
      const key = ingredient.name.toLowerCase();
      const old = map.get(key);

      map.set(key, {
        name: ingredient.name,
        quantity: [old?.quantity, ingredient.quantity]
          .filter(Boolean)
          .join(' + ')
      });
    }
  }

  const list = await ShoppingList.create({
    user: req.user._id,
    title: 'Generated from meal plan',
    items: [...map.values()]
  });

  await Notification.create({
    user: req.user._id,
    title: 'Shopping list generated',
    message: 'Your shopping list has been generated from your meal plan.',
    type: 'shopping'
  });

  res.status(201).json({ list });
}));

export default r;
