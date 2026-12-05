import mongoose from "mongoose";
import { GenderEnum, RoleEnum } from "../../common/enum/User.enum";
import {hashSync} from "bcrypt"
import sendEmail from "../../service/sendEmail";



export interface IUser {
  fname: string;
  lname: string;
  email: string;
  password: string;
  CPassword: string;
  age: number;
  gender: GenderEnum;
  phone: string;
  role: RoleEnum;
}

const userschema = new mongoose.Schema<IUser>({
  fname: {
    type: String,
    minlength: 5,
    maxlength: 15,
    trim: true,
    required: true,
  },
  lname: {
    type: String,
    minlength: 5,
    maxlength: 15,
    trim: true,
    required: true,
  },
  email: {
    type: String,
    minlength: 5,
    maxlength: 15,
    trim: true,
    required: true,
  },
  password: {
    type: String,
    minlength: 5,
    maxlength: 15,
    trim: true,
    required: true,
  },
  CPassword: {
    type: String,
    minlength: 5,
    maxlength: 15,
    trim: true,
    required: true,
  },
  age: { type: Number, required: true },
  gender: {
    type: String,
    minlength: 5,
    maxlength: 15,
    trim: true,
    required: true,
  },
  phone: {
    type: String,
    minlength: 5,
    maxlength: 15,
    trim: true,
    required: true,
  },
  role: {
    type: String,
    minlength: 5,
    maxlength: 15,
    trim: true,
    required: true,
  },
});
userschema.pre("save" , async function(){
this.password = hashSync(this.password , 12)

})
userschema.post("save" , async function(){
this.password = hashSync(this.password , 12)
await sendEmail({to :this.email , subject: "confirm email"})
})




export const UserModel = mongoose.model<IUser>("User", userschema);
