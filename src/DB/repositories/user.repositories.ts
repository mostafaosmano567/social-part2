import { Model } from "mongoose";
import type {
  QueryOptions,
  QueryFilter,
  ProjectionType,
 
  PopulateOptions,
} from "mongoose";
import { DBrepository } from "./db.repositories";
import { IUser, UserModel } from "../models/user.model";

export class UserRepositor extends DBrepository<IUser> {
constructor (public readonly model: Model <IUser> = UserModel){
  super(model)
}

createUser= async (data: Partial<IUser>)=> {
return await this.model.create([data])

}




}