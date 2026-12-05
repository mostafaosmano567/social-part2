import { NextFunction, Request, Response } from "express";
import { IUser} from "../../DB/models/user.model";
import { AppError } from "../../common/utils/globalErrorHandling";
import { UserRepositor } from "../../DB/repositories/user.repositories";


class AuthService {
  private readonly _userRepo = new UserRepositor() ;
  constructor() {}
  signup = async (req: Request, res: Response, next: NextFunction) => {
    let { fname, lname, email, password, CPassword, age, gender, phone, role }: IUser = req.body;
    
  
    const emailExists = await this._userRepo.findOne({
      filter: { email },
      projection: {},
      options: {},
    });
    if (emailExists) {
      throw new AppError(`Email:${email} already exists`, 400);
    }
    const newUser = await this._userRepo.createUser({
      fname,
      lname,
      email,
      password,
      CPassword,
      age,
      gender,
      phone,
      role,
    });
    res
      .status(201)
      .json({ message: "User created successfully", user: newUser });
  };
}

export default new AuthService();
