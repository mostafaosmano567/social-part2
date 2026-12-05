import { Model } from "mongoose";
import type {
  QueryOptions,
  QueryFilter,
  ProjectionType,
 
  PopulateOptions,
} from "mongoose";


export abstract class DBrepository<T> {
  constructor(public readonly model: Model<T>) {}

  create = async (data: Partial<T>) => {
    return await this.model.create([data]);
  };

  findOne = async ({
    filter,
    options = {},
    projection = {},
  }: {
    filter: QueryFilter<T>;
    projection: ProjectionType<T>;
    options: QueryOptions<T>;
  }) => {
    return await this.model.findOne(filter, null, options);
  };

  findById = async ({
    id,
    options = {},
  }: {
    id: any;
    options: QueryOptions<T>;
  }) => {
    return await this.model.findById(id, options);
  };

  findByIdAndUpdate = async ({
    id,
    update,
    options = {},
  }: {
    id: any;
    update: Partial<T>;
    options: QueryOptions<T>;
  }) => {
    return await this.model.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
      ...options,
    });
  };

  findOneAndUpdate = async ({
    filter,
    update,
    options = {},
  }: {
    filter: QueryFilter<T>;
    update: Partial<T>;
    options: QueryOptions<T>;
  }) => {
    return await this.model.findOneAndUpdate(filter, update, {
      new: true,
      runValidators: true,
      ...options,
    });
  };

  find = async ({
    filter,
    options = {},
  }: {
    filter: QueryFilter<T>;
    options: QueryOptions<T>;
  }) => {
    let query = this.model.find(filter);
    if (options?.select) query = query.select(options?.select);
    if (options?.limit) query = query.limit(options?.limit);
    if (options?.skip) query = query.skip(options?.skip);
    if (options?.populate)
      query = query.populate(options?.populate as PopulateOptions);
    return await query.exec();
  };
}
