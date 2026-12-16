const express = require('express');
const checkUserAuth = require('../middlewares/authMiddleware');

const profileRouter = express.Router();


profileRouter.get('/', checkUserAuth, async (req, res) => {
  try {

    const user = req.user;
    res.json({ user });
    
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

profileRouter.patch('/update', checkUserAuth, async (req, res) => {
  try {
    const user = req.user;
    const RUXSAT_ETILGAN_PROPERTILAR = ['firstName', 'lastName', 'about', 'skills', 'age', 'avatar', 'gender', 'phoneNumber']

    const isAllowed = Object.keys(req.body).every(key => RUXSAT_ETILGAN_PROPERTILAR.includes(key));
    if( !isAllowed ){
      throw new Error("Faqat ism, familiya, bio, ko‘nikmalar, yosh, avatar, jins va telefonni o‘zgartirish mumkin.");
    }

    const updatedUser = user;

    Object.keys(req.body).forEach(key => updatedUser[key] = req.body[key])

   await updatedUser.save()
    
    res.json({ message: 'Profil yangilandi.', user: updatedUser });
    
  } catch (err) {
    res.status(400).json({ message: err.message });
  }

})


module.exports = profileRouter

