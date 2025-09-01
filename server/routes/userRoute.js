import {registerUser, loginUser, userCredits} from '../controllers/userController.js'; //paymentRazorpay, verifyRazorpay 
import express from 'express';
import userAuth from '../middlewares/auth.js';

const userRouter = express.Router();

userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.get('/credits',userAuth, userCredits);
// userRouter.post('/pay-razor', userAuth, paymentRazorpay)
// userRouter.post('/verify-razor', verifyRazorpay)

export default userRouter;

// localhost:3000/api/user/register
// localhost:3000/api/user/login
// localhost:3000/api/user/credits