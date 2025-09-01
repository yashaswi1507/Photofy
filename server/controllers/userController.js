import userModel from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
// import razorpay from "razorpay";
// import transactionModel from "../models/transactionModel.js"
dotenv.config();

const registerUser = async (req, res) => {
    try{
        const {name, email, password} = req.body;

        console.log("Received data:", req.body);
        console.log("Name:", name, "| Email:", email, "| Password:", password);

        if(!name || !email || !password){
            return res.json({success: false, message: "Please fill all the fields"});

        }

        if (typeof password !== 'string') {
            return res.json({ success: false, message: "Password must be a string" });
        }

        const saltRounds = 10;
        const salt = await bcrypt.genSalt(saltRounds);
        // console.log("🧂 Salt generated:", salt);
        const hashedPassword = await bcrypt.hash(password, salt);

        const userData = {
            name,
            email,
            password: hashedPassword
        }

        const newUser = new userModel(userData);

        const user = await newUser.save();

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET);

        res.json({
            success: true, token, user:{
                // _id: user._id,
                name: user.name,
                // email: user.email,
                // creditBalance: user.creditBalance
            }
        })
 
    } catch(error){
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

const loginUser = async(req, res) =>{
    try{
        const {email, password} = req.body;

        const user = await userModel.findOne({email});

        if(!user){
            return res.json({success: false, message: "User not found"})
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if(isMatch){
             const token = jwt.sign({id: user._id}, process.env.JWT_SECRET);

        res.json({
            success: true, token, user:{
                // _id: user._id,
                name: user.name,
                // email: user.email,
                // creditBalance: user.creditBalance
            }})
        } else{
            return res.json({success: false, message: "Invalid credentials"})
        }
    } catch(error){
        console.log(error);
        res.json({success: false, message: error.message});
    }
}

const userCredits = async (req, res) => {
    try{
        const {userId} = req.body

        const user = await userModel.findById(userId);

        res.json({
            success: true, credits: user.creditBalance, user:{
                name: user.name,
            }
        })

    }catch(error){
        console.log(error.message);
        res.json({success: false, message: error.message});
    }
}

// const razorpayInstance = new razorpay({
//     // key_id: process.env.RAZORPAY_KEY_ID,
//     // key_secret: process.env.RAZORPAY_KEY_SECRET
// })

// const paymentRazorpay = async(req, res) =>{
//     try {
//         const {userId, planId} = res.body;

//         const userData = await userModel.findById(userId)

//         if (!userId || !planId){
//             return res.json({success: false, message: "Please provide userId and planId"});
//         }

//         let credits, plan, amount, date

//         switch(planId){
//             case 'Basic':
//                 credits = 100;
//                 plan = 'Basic';
//                 amount = 10; // 10 USD
//                 break;
//             case 'Advanced':
//                 credits = 500;
//                 plan = 'Advance';
//                 amount = 50; // 50 USD
//                 break;
//             case '':
//                 credits = 5000;
//                 plan = 'Business';
//                 amount = 250; // 10 USD
//                 break;
//             default:
//                 return res.json({success: false, message: "Invalid planId"});
//         }

//         date = Date.now();

//         const transactionData = {
//             userId, plan, amount, credits, date 
//         }

//         const newTransaction = await transactionModel.create(transactionData)
    
//         const options = {
//             amount: amount * 100,
//             currency: process.env.CURRENCY,
//             receipt: newTransaction._id,

//         }
//         await razorpayInstance.orders.create(options, (error, order)=>{
//             if(error){
//                 console.log(error);
//                 return res.json({success: false, message:error.message})
//             }

//             res.json({success: true, order})
//         })
//     } catch (error) {
//         console.log(error.message);
//         res.json({success: false, message: error.message});
//     }
// }

// const verifyRazorpay = async() =>{
//     try {
//         const {razorpay_order_id} = res.body;
//         const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id)

//         if (orderInfo.status === 'paid'){
//             const transactionData = await transactionModel.findById(orderInfo.receipt)

//             if(transactionData.payment){
//                 return res.json({success: false, message: "Payment Failed"})

//             }

//             const userData = await userModel.findById(transactionData.userId)

//             const creditBalance = userData.creditBalance + transactionData.credits

//             await userModel.findByIdAndUpdate(userData._id, {creditBalance})

//             await transactionModel.findByIdAndUpdate(transactionData._id, {payment: true})

//             res.json({success: true, message: "Credit Added"})
//         }else{
//             res.json({success: false, message: error.message})
//         }
//     } catch (error) {
//         console.log(error);
//         res.json({success: false, message: error.message})
//     }
// }
export {registerUser, loginUser, userCredits}  //paymentRazorpay, verifyRazorpay

