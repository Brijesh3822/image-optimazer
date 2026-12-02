
/**
 * Client
**/

import * as runtime from './runtime/library.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model Session
 * 
 */
export type Session = $Result.DefaultSelection<Prisma.$SessionPayload>
/**
 * Model Shop
 * 
 */
export type Shop = $Result.DefaultSelection<Prisma.$ShopPayload>
/**
 * Model Product
 * 
 */
export type Product = $Result.DefaultSelection<Prisma.$ProductPayload>
/**
 * Model Image
 * 
 */
export type Image = $Result.DefaultSelection<Prisma.$ImagePayload>
/**
 * Model OptimizationJob
 * 
 */
export type OptimizationJob = $Result.DefaultSelection<Prisma.$OptimizationJobPayload>
/**
 * Model ShopSettings
 * 
 */
export type ShopSettings = $Result.DefaultSelection<Prisma.$ShopSettingsPayload>
/**
 * Model ImageOptimization
 * 
 */
export type ImageOptimization = $Result.DefaultSelection<Prisma.$ImageOptimizationPayload>
/**
 * Model OptimizationSettings
 * 
 */
export type OptimizationSettings = $Result.DefaultSelection<Prisma.$OptimizationSettingsPayload>
/**
 * Model ImageAltTextHistory
 * 
 */
export type ImageAltTextHistory = $Result.DefaultSelection<Prisma.$ImageAltTextHistoryPayload>
/**
 * Model Subscription
 * 
 */
export type Subscription = $Result.DefaultSelection<Prisma.$SubscriptionPayload>
/**
 * Model BillingEvent
 * 
 */
export type BillingEvent = $Result.DefaultSelection<Prisma.$BillingEventPayload>

/**
 * Enums
 */
export namespace $Enums {
  export const ImageStatus: {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  OPTIMIZED: 'OPTIMIZED',
  FAILED: 'FAILED'
};

export type ImageStatus = (typeof ImageStatus)[keyof typeof ImageStatus]


export const JobStatus: {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED'
};

export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus]


export const OptimizationRecordStatus: {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  RESTORED: 'RESTORED',
  SKIPPED: 'SKIPPED'
};

export type OptimizationRecordStatus = (typeof OptimizationRecordStatus)[keyof typeof OptimizationRecordStatus]


export const PlanTier: {
  FREE: 'FREE',
  PRO: 'PRO',
  GROWTH: 'GROWTH'
};

export type PlanTier = (typeof PlanTier)[keyof typeof PlanTier]


export const SubscriptionStatus: {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
  DECLINED: 'DECLINED',
  FROZEN: 'FROZEN'
};

export type SubscriptionStatus = (typeof SubscriptionStatus)[keyof typeof SubscriptionStatus]

}

export type ImageStatus = $Enums.ImageStatus

export const ImageStatus: typeof $Enums.ImageStatus

export type JobStatus = $Enums.JobStatus

export const JobStatus: typeof $Enums.JobStatus

export type OptimizationRecordStatus = $Enums.OptimizationRecordStatus

export const OptimizationRecordStatus: typeof $Enums.OptimizationRecordStatus

export type PlanTier = $Enums.PlanTier

export const PlanTier: typeof $Enums.PlanTier

export type SubscriptionStatus = $Enums.SubscriptionStatus

export const SubscriptionStatus: typeof $Enums.SubscriptionStatus

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more Sessions
 * const sessions = await prisma.session.findMany()
 * ```
 *
 *
 * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  const U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   *
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient()
   * // Fetch zero or more Sessions
   * const sessions = await prisma.session.findMany()
   * ```
   *
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
   */

  constructor(optionsArg ?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): PrismaClient;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/concepts/components/prisma-client/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>


  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb<ClientOptions>, ExtArgs, $Utils.Call<Prisma.TypeMapCb<ClientOptions>, {
    extArgs: ExtArgs
  }>>

      /**
   * `prisma.session`: Exposes CRUD operations for the **Session** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Sessions
    * const sessions = await prisma.session.findMany()
    * ```
    */
  get session(): Prisma.SessionDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.shop`: Exposes CRUD operations for the **Shop** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Shops
    * const shops = await prisma.shop.findMany()
    * ```
    */
  get shop(): Prisma.ShopDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.product`: Exposes CRUD operations for the **Product** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Products
    * const products = await prisma.product.findMany()
    * ```
    */
  get product(): Prisma.ProductDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.image`: Exposes CRUD operations for the **Image** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Images
    * const images = await prisma.image.findMany()
    * ```
    */
  get image(): Prisma.ImageDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.optimizationJob`: Exposes CRUD operations for the **OptimizationJob** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more OptimizationJobs
    * const optimizationJobs = await prisma.optimizationJob.findMany()
    * ```
    */
  get optimizationJob(): Prisma.OptimizationJobDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.shopSettings`: Exposes CRUD operations for the **ShopSettings** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ShopSettings
    * const shopSettings = await prisma.shopSettings.findMany()
    * ```
    */
  get shopSettings(): Prisma.ShopSettingsDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.imageOptimization`: Exposes CRUD operations for the **ImageOptimization** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ImageOptimizations
    * const imageOptimizations = await prisma.imageOptimization.findMany()
    * ```
    */
  get imageOptimization(): Prisma.ImageOptimizationDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.optimizationSettings`: Exposes CRUD operations for the **OptimizationSettings** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more OptimizationSettings
    * const optimizationSettings = await prisma.optimizationSettings.findMany()
    * ```
    */
  get optimizationSettings(): Prisma.OptimizationSettingsDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.imageAltTextHistory`: Exposes CRUD operations for the **ImageAltTextHistory** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ImageAltTextHistories
    * const imageAltTextHistories = await prisma.imageAltTextHistory.findMany()
    * ```
    */
  get imageAltTextHistory(): Prisma.ImageAltTextHistoryDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.subscription`: Exposes CRUD operations for the **Subscription** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Subscriptions
    * const subscriptions = await prisma.subscription.findMany()
    * ```
    */
  get subscription(): Prisma.SubscriptionDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.billingEvent`: Exposes CRUD operations for the **BillingEvent** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more BillingEvents
    * const billingEvents = await prisma.billingEvent.findMany()
    * ```
    */
  get billingEvent(): Prisma.BillingEventDelegate<ExtArgs, ClientOptions>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
   * Metrics
   */
  export type Metrics = runtime.Metrics
  export type Metric<T> = runtime.Metric<T>
  export type MetricHistogram = runtime.MetricHistogram
  export type MetricHistogramBucket = runtime.MetricHistogramBucket

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 6.19.3
   * Query Engine version: c2990dca591cba766e3b7ef5d9e8a84796e47ab7
   */
  export type PrismaVersion = {
    client: string
  }

  export const prismaVersion: PrismaVersion

  /**
   * Utility Types
   */


  export import Bytes = runtime.Bytes
  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      (Without<T, U> & U) | (Without<U, T> & T)
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? P : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    Session: 'Session',
    Shop: 'Shop',
    Product: 'Product',
    Image: 'Image',
    OptimizationJob: 'OptimizationJob',
    ShopSettings: 'ShopSettings',
    ImageOptimization: 'ImageOptimization',
    OptimizationSettings: 'OptimizationSettings',
    ImageAltTextHistory: 'ImageAltTextHistory',
    Subscription: 'Subscription',
    BillingEvent: 'BillingEvent'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]


  export type Datasources = {
    db?: Datasource
  }

  interface TypeMapCb<ClientOptions = {}> extends $Utils.Fn<{extArgs: $Extensions.InternalArgs }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], ClientOptions extends { omit: infer OmitOptions } ? OmitOptions : {}>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> = {
    globalOmitOptions: {
      omit: GlobalOmitOptions
    }
    meta: {
      modelProps: "session" | "shop" | "product" | "image" | "optimizationJob" | "shopSettings" | "imageOptimization" | "optimizationSettings" | "imageAltTextHistory" | "subscription" | "billingEvent"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      Session: {
        payload: Prisma.$SessionPayload<ExtArgs>
        fields: Prisma.SessionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.SessionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.SessionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          findFirst: {
            args: Prisma.SessionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.SessionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          findMany: {
            args: Prisma.SessionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>[]
          }
          create: {
            args: Prisma.SessionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          createMany: {
            args: Prisma.SessionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.SessionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>[]
          }
          delete: {
            args: Prisma.SessionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          update: {
            args: Prisma.SessionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          deleteMany: {
            args: Prisma.SessionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.SessionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.SessionUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>[]
          }
          upsert: {
            args: Prisma.SessionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          aggregate: {
            args: Prisma.SessionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateSession>
          }
          groupBy: {
            args: Prisma.SessionGroupByArgs<ExtArgs>
            result: $Utils.Optional<SessionGroupByOutputType>[]
          }
          count: {
            args: Prisma.SessionCountArgs<ExtArgs>
            result: $Utils.Optional<SessionCountAggregateOutputType> | number
          }
        }
      }
      Shop: {
        payload: Prisma.$ShopPayload<ExtArgs>
        fields: Prisma.ShopFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ShopFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ShopFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          findFirst: {
            args: Prisma.ShopFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ShopFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          findMany: {
            args: Prisma.ShopFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>[]
          }
          create: {
            args: Prisma.ShopCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          createMany: {
            args: Prisma.ShopCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ShopCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>[]
          }
          delete: {
            args: Prisma.ShopDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          update: {
            args: Prisma.ShopUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          deleteMany: {
            args: Prisma.ShopDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ShopUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ShopUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>[]
          }
          upsert: {
            args: Prisma.ShopUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          aggregate: {
            args: Prisma.ShopAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateShop>
          }
          groupBy: {
            args: Prisma.ShopGroupByArgs<ExtArgs>
            result: $Utils.Optional<ShopGroupByOutputType>[]
          }
          count: {
            args: Prisma.ShopCountArgs<ExtArgs>
            result: $Utils.Optional<ShopCountAggregateOutputType> | number
          }
        }
      }
      Product: {
        payload: Prisma.$ProductPayload<ExtArgs>
        fields: Prisma.ProductFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ProductFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProductPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ProductFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProductPayload>
          }
          findFirst: {
            args: Prisma.ProductFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProductPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ProductFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProductPayload>
          }
          findMany: {
            args: Prisma.ProductFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProductPayload>[]
          }
          create: {
            args: Prisma.ProductCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProductPayload>
          }
          createMany: {
            args: Prisma.ProductCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ProductCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProductPayload>[]
          }
          delete: {
            args: Prisma.ProductDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProductPayload>
          }
          update: {
            args: Prisma.ProductUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProductPayload>
          }
          deleteMany: {
            args: Prisma.ProductDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ProductUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ProductUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProductPayload>[]
          }
          upsert: {
            args: Prisma.ProductUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProductPayload>
          }
          aggregate: {
            args: Prisma.ProductAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateProduct>
          }
          groupBy: {
            args: Prisma.ProductGroupByArgs<ExtArgs>
            result: $Utils.Optional<ProductGroupByOutputType>[]
          }
          count: {
            args: Prisma.ProductCountArgs<ExtArgs>
            result: $Utils.Optional<ProductCountAggregateOutputType> | number
          }
        }
      }
      Image: {
        payload: Prisma.$ImagePayload<ExtArgs>
        fields: Prisma.ImageFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ImageFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImagePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ImageFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImagePayload>
          }
          findFirst: {
            args: Prisma.ImageFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImagePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ImageFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImagePayload>
          }
          findMany: {
            args: Prisma.ImageFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImagePayload>[]
          }
          create: {
            args: Prisma.ImageCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImagePayload>
          }
          createMany: {
            args: Prisma.ImageCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ImageCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImagePayload>[]
          }
          delete: {
            args: Prisma.ImageDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImagePayload>
          }
          update: {
            args: Prisma.ImageUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImagePayload>
          }
          deleteMany: {
            args: Prisma.ImageDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ImageUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ImageUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImagePayload>[]
          }
          upsert: {
            args: Prisma.ImageUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImagePayload>
          }
          aggregate: {
            args: Prisma.ImageAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateImage>
          }
          groupBy: {
            args: Prisma.ImageGroupByArgs<ExtArgs>
            result: $Utils.Optional<ImageGroupByOutputType>[]
          }
          count: {
            args: Prisma.ImageCountArgs<ExtArgs>
            result: $Utils.Optional<ImageCountAggregateOutputType> | number
          }
        }
      }
      OptimizationJob: {
        payload: Prisma.$OptimizationJobPayload<ExtArgs>
        fields: Prisma.OptimizationJobFieldRefs
        operations: {
          findUnique: {
            args: Prisma.OptimizationJobFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationJobPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.OptimizationJobFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationJobPayload>
          }
          findFirst: {
            args: Prisma.OptimizationJobFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationJobPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.OptimizationJobFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationJobPayload>
          }
          findMany: {
            args: Prisma.OptimizationJobFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationJobPayload>[]
          }
          create: {
            args: Prisma.OptimizationJobCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationJobPayload>
          }
          createMany: {
            args: Prisma.OptimizationJobCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.OptimizationJobCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationJobPayload>[]
          }
          delete: {
            args: Prisma.OptimizationJobDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationJobPayload>
          }
          update: {
            args: Prisma.OptimizationJobUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationJobPayload>
          }
          deleteMany: {
            args: Prisma.OptimizationJobDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.OptimizationJobUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.OptimizationJobUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationJobPayload>[]
          }
          upsert: {
            args: Prisma.OptimizationJobUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationJobPayload>
          }
          aggregate: {
            args: Prisma.OptimizationJobAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateOptimizationJob>
          }
          groupBy: {
            args: Prisma.OptimizationJobGroupByArgs<ExtArgs>
            result: $Utils.Optional<OptimizationJobGroupByOutputType>[]
          }
          count: {
            args: Prisma.OptimizationJobCountArgs<ExtArgs>
            result: $Utils.Optional<OptimizationJobCountAggregateOutputType> | number
          }
        }
      }
      ShopSettings: {
        payload: Prisma.$ShopSettingsPayload<ExtArgs>
        fields: Prisma.ShopSettingsFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ShopSettingsFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopSettingsPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ShopSettingsFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopSettingsPayload>
          }
          findFirst: {
            args: Prisma.ShopSettingsFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopSettingsPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ShopSettingsFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopSettingsPayload>
          }
          findMany: {
            args: Prisma.ShopSettingsFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopSettingsPayload>[]
          }
          create: {
            args: Prisma.ShopSettingsCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopSettingsPayload>
          }
          createMany: {
            args: Prisma.ShopSettingsCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ShopSettingsCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopSettingsPayload>[]
          }
          delete: {
            args: Prisma.ShopSettingsDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopSettingsPayload>
          }
          update: {
            args: Prisma.ShopSettingsUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopSettingsPayload>
          }
          deleteMany: {
            args: Prisma.ShopSettingsDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ShopSettingsUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ShopSettingsUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopSettingsPayload>[]
          }
          upsert: {
            args: Prisma.ShopSettingsUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopSettingsPayload>
          }
          aggregate: {
            args: Prisma.ShopSettingsAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateShopSettings>
          }
          groupBy: {
            args: Prisma.ShopSettingsGroupByArgs<ExtArgs>
            result: $Utils.Optional<ShopSettingsGroupByOutputType>[]
          }
          count: {
            args: Prisma.ShopSettingsCountArgs<ExtArgs>
            result: $Utils.Optional<ShopSettingsCountAggregateOutputType> | number
          }
        }
      }
      ImageOptimization: {
        payload: Prisma.$ImageOptimizationPayload<ExtArgs>
        fields: Prisma.ImageOptimizationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ImageOptimizationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageOptimizationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ImageOptimizationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageOptimizationPayload>
          }
          findFirst: {
            args: Prisma.ImageOptimizationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageOptimizationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ImageOptimizationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageOptimizationPayload>
          }
          findMany: {
            args: Prisma.ImageOptimizationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageOptimizationPayload>[]
          }
          create: {
            args: Prisma.ImageOptimizationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageOptimizationPayload>
          }
          createMany: {
            args: Prisma.ImageOptimizationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ImageOptimizationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageOptimizationPayload>[]
          }
          delete: {
            args: Prisma.ImageOptimizationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageOptimizationPayload>
          }
          update: {
            args: Prisma.ImageOptimizationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageOptimizationPayload>
          }
          deleteMany: {
            args: Prisma.ImageOptimizationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ImageOptimizationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ImageOptimizationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageOptimizationPayload>[]
          }
          upsert: {
            args: Prisma.ImageOptimizationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageOptimizationPayload>
          }
          aggregate: {
            args: Prisma.ImageOptimizationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateImageOptimization>
          }
          groupBy: {
            args: Prisma.ImageOptimizationGroupByArgs<ExtArgs>
            result: $Utils.Optional<ImageOptimizationGroupByOutputType>[]
          }
          count: {
            args: Prisma.ImageOptimizationCountArgs<ExtArgs>
            result: $Utils.Optional<ImageOptimizationCountAggregateOutputType> | number
          }
        }
      }
      OptimizationSettings: {
        payload: Prisma.$OptimizationSettingsPayload<ExtArgs>
        fields: Prisma.OptimizationSettingsFieldRefs
        operations: {
          findUnique: {
            args: Prisma.OptimizationSettingsFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationSettingsPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.OptimizationSettingsFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationSettingsPayload>
          }
          findFirst: {
            args: Prisma.OptimizationSettingsFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationSettingsPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.OptimizationSettingsFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationSettingsPayload>
          }
          findMany: {
            args: Prisma.OptimizationSettingsFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationSettingsPayload>[]
          }
          create: {
            args: Prisma.OptimizationSettingsCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationSettingsPayload>
          }
          createMany: {
            args: Prisma.OptimizationSettingsCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.OptimizationSettingsCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationSettingsPayload>[]
          }
          delete: {
            args: Prisma.OptimizationSettingsDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationSettingsPayload>
          }
          update: {
            args: Prisma.OptimizationSettingsUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationSettingsPayload>
          }
          deleteMany: {
            args: Prisma.OptimizationSettingsDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.OptimizationSettingsUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.OptimizationSettingsUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationSettingsPayload>[]
          }
          upsert: {
            args: Prisma.OptimizationSettingsUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OptimizationSettingsPayload>
          }
          aggregate: {
            args: Prisma.OptimizationSettingsAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateOptimizationSettings>
          }
          groupBy: {
            args: Prisma.OptimizationSettingsGroupByArgs<ExtArgs>
            result: $Utils.Optional<OptimizationSettingsGroupByOutputType>[]
          }
          count: {
            args: Prisma.OptimizationSettingsCountArgs<ExtArgs>
            result: $Utils.Optional<OptimizationSettingsCountAggregateOutputType> | number
          }
        }
      }
      ImageAltTextHistory: {
        payload: Prisma.$ImageAltTextHistoryPayload<ExtArgs>
        fields: Prisma.ImageAltTextHistoryFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ImageAltTextHistoryFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageAltTextHistoryPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ImageAltTextHistoryFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageAltTextHistoryPayload>
          }
          findFirst: {
            args: Prisma.ImageAltTextHistoryFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageAltTextHistoryPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ImageAltTextHistoryFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageAltTextHistoryPayload>
          }
          findMany: {
            args: Prisma.ImageAltTextHistoryFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageAltTextHistoryPayload>[]
          }
          create: {
            args: Prisma.ImageAltTextHistoryCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageAltTextHistoryPayload>
          }
          createMany: {
            args: Prisma.ImageAltTextHistoryCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ImageAltTextHistoryCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageAltTextHistoryPayload>[]
          }
          delete: {
            args: Prisma.ImageAltTextHistoryDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageAltTextHistoryPayload>
          }
          update: {
            args: Prisma.ImageAltTextHistoryUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageAltTextHistoryPayload>
          }
          deleteMany: {
            args: Prisma.ImageAltTextHistoryDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ImageAltTextHistoryUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ImageAltTextHistoryUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageAltTextHistoryPayload>[]
          }
          upsert: {
            args: Prisma.ImageAltTextHistoryUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ImageAltTextHistoryPayload>
          }
          aggregate: {
            args: Prisma.ImageAltTextHistoryAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateImageAltTextHistory>
          }
          groupBy: {
            args: Prisma.ImageAltTextHistoryGroupByArgs<ExtArgs>
            result: $Utils.Optional<ImageAltTextHistoryGroupByOutputType>[]
          }
          count: {
            args: Prisma.ImageAltTextHistoryCountArgs<ExtArgs>
            result: $Utils.Optional<ImageAltTextHistoryCountAggregateOutputType> | number
          }
        }
      }
      Subscription: {
        payload: Prisma.$SubscriptionPayload<ExtArgs>
        fields: Prisma.SubscriptionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.SubscriptionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubscriptionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.SubscriptionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubscriptionPayload>
          }
          findFirst: {
            args: Prisma.SubscriptionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubscriptionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.SubscriptionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubscriptionPayload>
          }
          findMany: {
            args: Prisma.SubscriptionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubscriptionPayload>[]
          }
          create: {
            args: Prisma.SubscriptionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubscriptionPayload>
          }
          createMany: {
            args: Prisma.SubscriptionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.SubscriptionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubscriptionPayload>[]
          }
          delete: {
            args: Prisma.SubscriptionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubscriptionPayload>
          }
          update: {
            args: Prisma.SubscriptionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubscriptionPayload>
          }
          deleteMany: {
            args: Prisma.SubscriptionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.SubscriptionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.SubscriptionUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubscriptionPayload>[]
          }
          upsert: {
            args: Prisma.SubscriptionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubscriptionPayload>
          }
          aggregate: {
            args: Prisma.SubscriptionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateSubscription>
          }
          groupBy: {
            args: Prisma.SubscriptionGroupByArgs<ExtArgs>
            result: $Utils.Optional<SubscriptionGroupByOutputType>[]
          }
          count: {
            args: Prisma.SubscriptionCountArgs<ExtArgs>
            result: $Utils.Optional<SubscriptionCountAggregateOutputType> | number
          }
        }
      }
      BillingEvent: {
        payload: Prisma.$BillingEventPayload<ExtArgs>
        fields: Prisma.BillingEventFieldRefs
        operations: {
          findUnique: {
            args: Prisma.BillingEventFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BillingEventPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.BillingEventFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BillingEventPayload>
          }
          findFirst: {
            args: Prisma.BillingEventFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BillingEventPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.BillingEventFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BillingEventPayload>
          }
          findMany: {
            args: Prisma.BillingEventFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BillingEventPayload>[]
          }
          create: {
            args: Prisma.BillingEventCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BillingEventPayload>
          }
          createMany: {
            args: Prisma.BillingEventCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.BillingEventCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BillingEventPayload>[]
          }
          delete: {
            args: Prisma.BillingEventDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BillingEventPayload>
          }
          update: {
            args: Prisma.BillingEventUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BillingEventPayload>
          }
          deleteMany: {
            args: Prisma.BillingEventDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.BillingEventUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.BillingEventUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BillingEventPayload>[]
          }
          upsert: {
            args: Prisma.BillingEventUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BillingEventPayload>
          }
          aggregate: {
            args: Prisma.BillingEventAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateBillingEvent>
          }
          groupBy: {
            args: Prisma.BillingEventGroupByArgs<ExtArgs>
            result: $Utils.Optional<BillingEventGroupByOutputType>[]
          }
          count: {
            args: Prisma.BillingEventCountArgs<ExtArgs>
            result: $Utils.Optional<BillingEventCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasources?: Datasources
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasourceUrl?: string
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Shorthand for `emit: 'stdout'`
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events only
     * log: [
     *   { emit: 'event', level: 'query' },
     *   { emit: 'event', level: 'info' },
     *   { emit: 'event', level: 'warn' }
     *   { emit: 'event', level: 'error' }
     * ]
     * 
     * / Emit as events and log to stdout
     * og: [
     *  { emit: 'stdout', level: 'query' },
     *  { emit: 'stdout', level: 'info' },
     *  { emit: 'stdout', level: 'warn' }
     *  { emit: 'stdout', level: 'error' }
     * 
     * ```
     * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/logging#the-log-option).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
    /**
     * Instance of a Driver Adapter, e.g., like one provided by `@prisma/adapter-planetscale`
     */
    adapter?: runtime.SqlDriverAdapterFactory | null
    /**
     * Global configuration for omitting model fields by default.
     * 
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   omit: {
     *     user: {
     *       password: true
     *     }
     *   }
     * })
     * ```
     */
    omit?: Prisma.GlobalOmitConfig
  }
  export type GlobalOmitConfig = {
    session?: SessionOmit
    shop?: ShopOmit
    product?: ProductOmit
    image?: ImageOmit
    optimizationJob?: OptimizationJobOmit
    shopSettings?: ShopSettingsOmit
    imageOptimization?: ImageOptimizationOmit
    optimizationSettings?: OptimizationSettingsOmit
    imageAltTextHistory?: ImageAltTextHistoryOmit
    subscription?: SubscriptionOmit
    billingEvent?: BillingEventOmit
  }

  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type CheckIsLogLevel<T> = T extends LogLevel ? T : never;

  export type GetLogType<T> = CheckIsLogLevel<
    T extends LogDefinition ? T['level'] : T
  >;

  export type GetEvents<T extends any[]> = T extends Array<LogLevel | LogDefinition>
    ? GetLogType<T[number]>
    : never;

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'updateManyAndReturn'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type ShopCountOutputType
   */

  export type ShopCountOutputType = {
    images: number
    optimizationJobs: number
    products: number
    billingEvents: number
  }

  export type ShopCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    images?: boolean | ShopCountOutputTypeCountImagesArgs
    optimizationJobs?: boolean | ShopCountOutputTypeCountOptimizationJobsArgs
    products?: boolean | ShopCountOutputTypeCountProductsArgs
    billingEvents?: boolean | ShopCountOutputTypeCountBillingEventsArgs
  }

  // Custom InputTypes
  /**
   * ShopCountOutputType without action
   */
  export type ShopCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopCountOutputType
     */
    select?: ShopCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * ShopCountOutputType without action
   */
  export type ShopCountOutputTypeCountImagesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageWhereInput
  }

  /**
   * ShopCountOutputType without action
   */
  export type ShopCountOutputTypeCountOptimizationJobsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: OptimizationJobWhereInput
  }

  /**
   * ShopCountOutputType without action
   */
  export type ShopCountOutputTypeCountProductsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ProductWhereInput
  }

  /**
   * ShopCountOutputType without action
   */
  export type ShopCountOutputTypeCountBillingEventsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: BillingEventWhereInput
  }


  /**
   * Count Type ProductCountOutputType
   */

  export type ProductCountOutputType = {
    images: number
    optimizationJobs: number
  }

  export type ProductCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    images?: boolean | ProductCountOutputTypeCountImagesArgs
    optimizationJobs?: boolean | ProductCountOutputTypeCountOptimizationJobsArgs
  }

  // Custom InputTypes
  /**
   * ProductCountOutputType without action
   */
  export type ProductCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProductCountOutputType
     */
    select?: ProductCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * ProductCountOutputType without action
   */
  export type ProductCountOutputTypeCountImagesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageWhereInput
  }

  /**
   * ProductCountOutputType without action
   */
  export type ProductCountOutputTypeCountOptimizationJobsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: OptimizationJobWhereInput
  }


  /**
   * Count Type ImageCountOutputType
   */

  export type ImageCountOutputType = {
    optimizationJobs: number
  }

  export type ImageCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    optimizationJobs?: boolean | ImageCountOutputTypeCountOptimizationJobsArgs
  }

  // Custom InputTypes
  /**
   * ImageCountOutputType without action
   */
  export type ImageCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageCountOutputType
     */
    select?: ImageCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * ImageCountOutputType without action
   */
  export type ImageCountOutputTypeCountOptimizationJobsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: OptimizationJobWhereInput
  }


  /**
   * Models
   */

  /**
   * Model Session
   */

  export type AggregateSession = {
    _count: SessionCountAggregateOutputType | null
    _avg: SessionAvgAggregateOutputType | null
    _sum: SessionSumAggregateOutputType | null
    _min: SessionMinAggregateOutputType | null
    _max: SessionMaxAggregateOutputType | null
  }

  export type SessionAvgAggregateOutputType = {
    userId: number | null
  }

  export type SessionSumAggregateOutputType = {
    userId: bigint | null
  }

  export type SessionMinAggregateOutputType = {
    id: string | null
    shop: string | null
    state: string | null
    isOnline: boolean | null
    scope: string | null
    expires: Date | null
    accessToken: string | null
    firstName: string | null
    lastName: string | null
    email: string | null
    accountOwner: boolean | null
    locale: string | null
    collaborator: boolean | null
    emailVerified: boolean | null
    refreshToken: string | null
    refreshTokenExpires: Date | null
    createdAt: Date | null
    updatedAt: Date | null
    userId: bigint | null
  }

  export type SessionMaxAggregateOutputType = {
    id: string | null
    shop: string | null
    state: string | null
    isOnline: boolean | null
    scope: string | null
    expires: Date | null
    accessToken: string | null
    firstName: string | null
    lastName: string | null
    email: string | null
    accountOwner: boolean | null
    locale: string | null
    collaborator: boolean | null
    emailVerified: boolean | null
    refreshToken: string | null
    refreshTokenExpires: Date | null
    createdAt: Date | null
    updatedAt: Date | null
    userId: bigint | null
  }

  export type SessionCountAggregateOutputType = {
    id: number
    shop: number
    state: number
    isOnline: number
    scope: number
    expires: number
    accessToken: number
    firstName: number
    lastName: number
    email: number
    accountOwner: number
    locale: number
    collaborator: number
    emailVerified: number
    refreshToken: number
    refreshTokenExpires: number
    createdAt: number
    updatedAt: number
    userId: number
    _all: number
  }


  export type SessionAvgAggregateInputType = {
    userId?: true
  }

  export type SessionSumAggregateInputType = {
    userId?: true
  }

  export type SessionMinAggregateInputType = {
    id?: true
    shop?: true
    state?: true
    isOnline?: true
    scope?: true
    expires?: true
    accessToken?: true
    firstName?: true
    lastName?: true
    email?: true
    accountOwner?: true
    locale?: true
    collaborator?: true
    emailVerified?: true
    refreshToken?: true
    refreshTokenExpires?: true
    createdAt?: true
    updatedAt?: true
    userId?: true
  }

  export type SessionMaxAggregateInputType = {
    id?: true
    shop?: true
    state?: true
    isOnline?: true
    scope?: true
    expires?: true
    accessToken?: true
    firstName?: true
    lastName?: true
    email?: true
    accountOwner?: true
    locale?: true
    collaborator?: true
    emailVerified?: true
    refreshToken?: true
    refreshTokenExpires?: true
    createdAt?: true
    updatedAt?: true
    userId?: true
  }

  export type SessionCountAggregateInputType = {
    id?: true
    shop?: true
    state?: true
    isOnline?: true
    scope?: true
    expires?: true
    accessToken?: true
    firstName?: true
    lastName?: true
    email?: true
    accountOwner?: true
    locale?: true
    collaborator?: true
    emailVerified?: true
    refreshToken?: true
    refreshTokenExpires?: true
    createdAt?: true
    updatedAt?: true
    userId?: true
    _all?: true
  }

  export type SessionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Session to aggregate.
     */
    where?: SessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: SessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Sessions
    **/
    _count?: true | SessionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: SessionAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: SessionSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: SessionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: SessionMaxAggregateInputType
  }

  export type GetSessionAggregateType<T extends SessionAggregateArgs> = {
        [P in keyof T & keyof AggregateSession]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSession[P]>
      : GetScalarType<T[P], AggregateSession[P]>
  }




  export type SessionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SessionWhereInput
    orderBy?: SessionOrderByWithAggregationInput | SessionOrderByWithAggregationInput[]
    by: SessionScalarFieldEnum[] | SessionScalarFieldEnum
    having?: SessionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: SessionCountAggregateInputType | true
    _avg?: SessionAvgAggregateInputType
    _sum?: SessionSumAggregateInputType
    _min?: SessionMinAggregateInputType
    _max?: SessionMaxAggregateInputType
  }

  export type SessionGroupByOutputType = {
    id: string
    shop: string
    state: string
    isOnline: boolean
    scope: string | null
    expires: Date | null
    accessToken: string
    firstName: string | null
    lastName: string | null
    email: string | null
    accountOwner: boolean
    locale: string | null
    collaborator: boolean | null
    emailVerified: boolean | null
    refreshToken: string | null
    refreshTokenExpires: Date | null
    createdAt: Date
    updatedAt: Date
    userId: bigint | null
    _count: SessionCountAggregateOutputType | null
    _avg: SessionAvgAggregateOutputType | null
    _sum: SessionSumAggregateOutputType | null
    _min: SessionMinAggregateOutputType | null
    _max: SessionMaxAggregateOutputType | null
  }

  type GetSessionGroupByPayload<T extends SessionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SessionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof SessionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], SessionGroupByOutputType[P]>
            : GetScalarType<T[P], SessionGroupByOutputType[P]>
        }
      >
    >


  export type SessionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    state?: boolean
    isOnline?: boolean
    scope?: boolean
    expires?: boolean
    accessToken?: boolean
    firstName?: boolean
    lastName?: boolean
    email?: boolean
    accountOwner?: boolean
    locale?: boolean
    collaborator?: boolean
    emailVerified?: boolean
    refreshToken?: boolean
    refreshTokenExpires?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    userId?: boolean
  }, ExtArgs["result"]["session"]>

  export type SessionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    state?: boolean
    isOnline?: boolean
    scope?: boolean
    expires?: boolean
    accessToken?: boolean
    firstName?: boolean
    lastName?: boolean
    email?: boolean
    accountOwner?: boolean
    locale?: boolean
    collaborator?: boolean
    emailVerified?: boolean
    refreshToken?: boolean
    refreshTokenExpires?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    userId?: boolean
  }, ExtArgs["result"]["session"]>

  export type SessionSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    state?: boolean
    isOnline?: boolean
    scope?: boolean
    expires?: boolean
    accessToken?: boolean
    firstName?: boolean
    lastName?: boolean
    email?: boolean
    accountOwner?: boolean
    locale?: boolean
    collaborator?: boolean
    emailVerified?: boolean
    refreshToken?: boolean
    refreshTokenExpires?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    userId?: boolean
  }, ExtArgs["result"]["session"]>

  export type SessionSelectScalar = {
    id?: boolean
    shop?: boolean
    state?: boolean
    isOnline?: boolean
    scope?: boolean
    expires?: boolean
    accessToken?: boolean
    firstName?: boolean
    lastName?: boolean
    email?: boolean
    accountOwner?: boolean
    locale?: boolean
    collaborator?: boolean
    emailVerified?: boolean
    refreshToken?: boolean
    refreshTokenExpires?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    userId?: boolean
  }

  export type SessionOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shop" | "state" | "isOnline" | "scope" | "expires" | "accessToken" | "firstName" | "lastName" | "email" | "accountOwner" | "locale" | "collaborator" | "emailVerified" | "refreshToken" | "refreshTokenExpires" | "createdAt" | "updatedAt" | "userId", ExtArgs["result"]["session"]>

  export type $SessionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Session"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shop: string
      state: string
      isOnline: boolean
      scope: string | null
      expires: Date | null
      accessToken: string
      firstName: string | null
      lastName: string | null
      email: string | null
      accountOwner: boolean
      locale: string | null
      collaborator: boolean | null
      emailVerified: boolean | null
      refreshToken: string | null
      refreshTokenExpires: Date | null
      createdAt: Date
      updatedAt: Date
      userId: bigint | null
    }, ExtArgs["result"]["session"]>
    composites: {}
  }

  type SessionGetPayload<S extends boolean | null | undefined | SessionDefaultArgs> = $Result.GetResult<Prisma.$SessionPayload, S>

  type SessionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<SessionFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: SessionCountAggregateInputType | true
    }

  export interface SessionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Session'], meta: { name: 'Session' } }
    /**
     * Find zero or one Session that matches the filter.
     * @param {SessionFindUniqueArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SessionFindUniqueArgs>(args: SelectSubset<T, SessionFindUniqueArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Session that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {SessionFindUniqueOrThrowArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SessionFindUniqueOrThrowArgs>(args: SelectSubset<T, SessionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Session that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionFindFirstArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SessionFindFirstArgs>(args?: SelectSubset<T, SessionFindFirstArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Session that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionFindFirstOrThrowArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SessionFindFirstOrThrowArgs>(args?: SelectSubset<T, SessionFindFirstOrThrowArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Sessions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Sessions
     * const sessions = await prisma.session.findMany()
     * 
     * // Get first 10 Sessions
     * const sessions = await prisma.session.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const sessionWithIdOnly = await prisma.session.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends SessionFindManyArgs>(args?: SelectSubset<T, SessionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Session.
     * @param {SessionCreateArgs} args - Arguments to create a Session.
     * @example
     * // Create one Session
     * const Session = await prisma.session.create({
     *   data: {
     *     // ... data to create a Session
     *   }
     * })
     * 
     */
    create<T extends SessionCreateArgs>(args: SelectSubset<T, SessionCreateArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Sessions.
     * @param {SessionCreateManyArgs} args - Arguments to create many Sessions.
     * @example
     * // Create many Sessions
     * const session = await prisma.session.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends SessionCreateManyArgs>(args?: SelectSubset<T, SessionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Sessions and returns the data saved in the database.
     * @param {SessionCreateManyAndReturnArgs} args - Arguments to create many Sessions.
     * @example
     * // Create many Sessions
     * const session = await prisma.session.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Sessions and only return the `id`
     * const sessionWithIdOnly = await prisma.session.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends SessionCreateManyAndReturnArgs>(args?: SelectSubset<T, SessionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Session.
     * @param {SessionDeleteArgs} args - Arguments to delete one Session.
     * @example
     * // Delete one Session
     * const Session = await prisma.session.delete({
     *   where: {
     *     // ... filter to delete one Session
     *   }
     * })
     * 
     */
    delete<T extends SessionDeleteArgs>(args: SelectSubset<T, SessionDeleteArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Session.
     * @param {SessionUpdateArgs} args - Arguments to update one Session.
     * @example
     * // Update one Session
     * const session = await prisma.session.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends SessionUpdateArgs>(args: SelectSubset<T, SessionUpdateArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Sessions.
     * @param {SessionDeleteManyArgs} args - Arguments to filter Sessions to delete.
     * @example
     * // Delete a few Sessions
     * const { count } = await prisma.session.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends SessionDeleteManyArgs>(args?: SelectSubset<T, SessionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Sessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Sessions
     * const session = await prisma.session.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends SessionUpdateManyArgs>(args: SelectSubset<T, SessionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Sessions and returns the data updated in the database.
     * @param {SessionUpdateManyAndReturnArgs} args - Arguments to update many Sessions.
     * @example
     * // Update many Sessions
     * const session = await prisma.session.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Sessions and only return the `id`
     * const sessionWithIdOnly = await prisma.session.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends SessionUpdateManyAndReturnArgs>(args: SelectSubset<T, SessionUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Session.
     * @param {SessionUpsertArgs} args - Arguments to update or create a Session.
     * @example
     * // Update or create a Session
     * const session = await prisma.session.upsert({
     *   create: {
     *     // ... data to create a Session
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Session we want to update
     *   }
     * })
     */
    upsert<T extends SessionUpsertArgs>(args: SelectSubset<T, SessionUpsertArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Sessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionCountArgs} args - Arguments to filter Sessions to count.
     * @example
     * // Count the number of Sessions
     * const count = await prisma.session.count({
     *   where: {
     *     // ... the filter for the Sessions we want to count
     *   }
     * })
    **/
    count<T extends SessionCountArgs>(
      args?: Subset<T, SessionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], SessionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Session.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends SessionAggregateArgs>(args: Subset<T, SessionAggregateArgs>): Prisma.PrismaPromise<GetSessionAggregateType<T>>

    /**
     * Group by Session.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends SessionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: SessionGroupByArgs['orderBy'] }
        : { orderBy?: SessionGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, SessionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetSessionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Session model
   */
  readonly fields: SessionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Session.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SessionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Session model
   */
  interface SessionFieldRefs {
    readonly id: FieldRef<"Session", 'String'>
    readonly shop: FieldRef<"Session", 'String'>
    readonly state: FieldRef<"Session", 'String'>
    readonly isOnline: FieldRef<"Session", 'Boolean'>
    readonly scope: FieldRef<"Session", 'String'>
    readonly expires: FieldRef<"Session", 'DateTime'>
    readonly accessToken: FieldRef<"Session", 'String'>
    readonly firstName: FieldRef<"Session", 'String'>
    readonly lastName: FieldRef<"Session", 'String'>
    readonly email: FieldRef<"Session", 'String'>
    readonly accountOwner: FieldRef<"Session", 'Boolean'>
    readonly locale: FieldRef<"Session", 'String'>
    readonly collaborator: FieldRef<"Session", 'Boolean'>
    readonly emailVerified: FieldRef<"Session", 'Boolean'>
    readonly refreshToken: FieldRef<"Session", 'String'>
    readonly refreshTokenExpires: FieldRef<"Session", 'DateTime'>
    readonly createdAt: FieldRef<"Session", 'DateTime'>
    readonly updatedAt: FieldRef<"Session", 'DateTime'>
    readonly userId: FieldRef<"Session", 'BigInt'>
  }
    

  // Custom InputTypes
  /**
   * Session findUnique
   */
  export type SessionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Filter, which Session to fetch.
     */
    where: SessionWhereUniqueInput
  }

  /**
   * Session findUniqueOrThrow
   */
  export type SessionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Filter, which Session to fetch.
     */
    where: SessionWhereUniqueInput
  }

  /**
   * Session findFirst
   */
  export type SessionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Filter, which Session to fetch.
     */
    where?: SessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Sessions.
     */
    cursor?: SessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Sessions.
     */
    distinct?: SessionScalarFieldEnum | SessionScalarFieldEnum[]
  }

  /**
   * Session findFirstOrThrow
   */
  export type SessionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Filter, which Session to fetch.
     */
    where?: SessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Sessions.
     */
    cursor?: SessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Sessions.
     */
    distinct?: SessionScalarFieldEnum | SessionScalarFieldEnum[]
  }

  /**
   * Session findMany
   */
  export type SessionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Filter, which Sessions to fetch.
     */
    where?: SessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Sessions.
     */
    cursor?: SessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sessions.
     */
    skip?: number
    distinct?: SessionScalarFieldEnum | SessionScalarFieldEnum[]
  }

  /**
   * Session create
   */
  export type SessionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * The data needed to create a Session.
     */
    data: XOR<SessionCreateInput, SessionUncheckedCreateInput>
  }

  /**
   * Session createMany
   */
  export type SessionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Sessions.
     */
    data: SessionCreateManyInput | SessionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Session createManyAndReturn
   */
  export type SessionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * The data used to create many Sessions.
     */
    data: SessionCreateManyInput | SessionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Session update
   */
  export type SessionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * The data needed to update a Session.
     */
    data: XOR<SessionUpdateInput, SessionUncheckedUpdateInput>
    /**
     * Choose, which Session to update.
     */
    where: SessionWhereUniqueInput
  }

  /**
   * Session updateMany
   */
  export type SessionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Sessions.
     */
    data: XOR<SessionUpdateManyMutationInput, SessionUncheckedUpdateManyInput>
    /**
     * Filter which Sessions to update
     */
    where?: SessionWhereInput
    /**
     * Limit how many Sessions to update.
     */
    limit?: number
  }

  /**
   * Session updateManyAndReturn
   */
  export type SessionUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * The data used to update Sessions.
     */
    data: XOR<SessionUpdateManyMutationInput, SessionUncheckedUpdateManyInput>
    /**
     * Filter which Sessions to update
     */
    where?: SessionWhereInput
    /**
     * Limit how many Sessions to update.
     */
    limit?: number
  }

  /**
   * Session upsert
   */
  export type SessionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * The filter to search for the Session to update in case it exists.
     */
    where: SessionWhereUniqueInput
    /**
     * In case the Session found by the `where` argument doesn't exist, create a new Session with this data.
     */
    create: XOR<SessionCreateInput, SessionUncheckedCreateInput>
    /**
     * In case the Session was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SessionUpdateInput, SessionUncheckedUpdateInput>
  }

  /**
   * Session delete
   */
  export type SessionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Filter which Session to delete.
     */
    where: SessionWhereUniqueInput
  }

  /**
   * Session deleteMany
   */
  export type SessionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Sessions to delete
     */
    where?: SessionWhereInput
    /**
     * Limit how many Sessions to delete.
     */
    limit?: number
  }

  /**
   * Session without action
   */
  export type SessionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
  }


  /**
   * Model Shop
   */

  export type AggregateShop = {
    _count: ShopCountAggregateOutputType | null
    _min: ShopMinAggregateOutputType | null
    _max: ShopMaxAggregateOutputType | null
  }

  export type ShopMinAggregateOutputType = {
    id: string | null
    shopifyDomain: string | null
    shopifyShopId: string | null
    name: string | null
    email: string | null
    currencyCode: string | null
    timezone: string | null
    installed: boolean | null
    installedAt: Date | null
    uninstalledAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ShopMaxAggregateOutputType = {
    id: string | null
    shopifyDomain: string | null
    shopifyShopId: string | null
    name: string | null
    email: string | null
    currencyCode: string | null
    timezone: string | null
    installed: boolean | null
    installedAt: Date | null
    uninstalledAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ShopCountAggregateOutputType = {
    id: number
    shopifyDomain: number
    shopifyShopId: number
    name: number
    email: number
    currencyCode: number
    timezone: number
    installed: number
    installedAt: number
    uninstalledAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ShopMinAggregateInputType = {
    id?: true
    shopifyDomain?: true
    shopifyShopId?: true
    name?: true
    email?: true
    currencyCode?: true
    timezone?: true
    installed?: true
    installedAt?: true
    uninstalledAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ShopMaxAggregateInputType = {
    id?: true
    shopifyDomain?: true
    shopifyShopId?: true
    name?: true
    email?: true
    currencyCode?: true
    timezone?: true
    installed?: true
    installedAt?: true
    uninstalledAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ShopCountAggregateInputType = {
    id?: true
    shopifyDomain?: true
    shopifyShopId?: true
    name?: true
    email?: true
    currencyCode?: true
    timezone?: true
    installed?: true
    installedAt?: true
    uninstalledAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ShopAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Shop to aggregate.
     */
    where?: ShopWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Shops to fetch.
     */
    orderBy?: ShopOrderByWithRelationInput | ShopOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ShopWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Shops from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Shops.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Shops
    **/
    _count?: true | ShopCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ShopMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ShopMaxAggregateInputType
  }

  export type GetShopAggregateType<T extends ShopAggregateArgs> = {
        [P in keyof T & keyof AggregateShop]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateShop[P]>
      : GetScalarType<T[P], AggregateShop[P]>
  }




  export type ShopGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ShopWhereInput
    orderBy?: ShopOrderByWithAggregationInput | ShopOrderByWithAggregationInput[]
    by: ShopScalarFieldEnum[] | ShopScalarFieldEnum
    having?: ShopScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ShopCountAggregateInputType | true
    _min?: ShopMinAggregateInputType
    _max?: ShopMaxAggregateInputType
  }

  export type ShopGroupByOutputType = {
    id: string
    shopifyDomain: string
    shopifyShopId: string | null
    name: string | null
    email: string | null
    currencyCode: string | null
    timezone: string | null
    installed: boolean
    installedAt: Date
    uninstalledAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: ShopCountAggregateOutputType | null
    _min: ShopMinAggregateOutputType | null
    _max: ShopMaxAggregateOutputType | null
  }

  type GetShopGroupByPayload<T extends ShopGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ShopGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ShopGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ShopGroupByOutputType[P]>
            : GetScalarType<T[P], ShopGroupByOutputType[P]>
        }
      >
    >


  export type ShopSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopifyDomain?: boolean
    shopifyShopId?: boolean
    name?: boolean
    email?: boolean
    currencyCode?: boolean
    timezone?: boolean
    installed?: boolean
    installedAt?: boolean
    uninstalledAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    images?: boolean | Shop$imagesArgs<ExtArgs>
    optimizationJobs?: boolean | Shop$optimizationJobsArgs<ExtArgs>
    products?: boolean | Shop$productsArgs<ExtArgs>
    settings?: boolean | Shop$settingsArgs<ExtArgs>
    subscription?: boolean | Shop$subscriptionArgs<ExtArgs>
    billingEvents?: boolean | Shop$billingEventsArgs<ExtArgs>
    _count?: boolean | ShopCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shop"]>

  export type ShopSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopifyDomain?: boolean
    shopifyShopId?: boolean
    name?: boolean
    email?: boolean
    currencyCode?: boolean
    timezone?: boolean
    installed?: boolean
    installedAt?: boolean
    uninstalledAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["shop"]>

  export type ShopSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopifyDomain?: boolean
    shopifyShopId?: boolean
    name?: boolean
    email?: boolean
    currencyCode?: boolean
    timezone?: boolean
    installed?: boolean
    installedAt?: boolean
    uninstalledAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["shop"]>

  export type ShopSelectScalar = {
    id?: boolean
    shopifyDomain?: boolean
    shopifyShopId?: boolean
    name?: boolean
    email?: boolean
    currencyCode?: boolean
    timezone?: boolean
    installed?: boolean
    installedAt?: boolean
    uninstalledAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ShopOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shopifyDomain" | "shopifyShopId" | "name" | "email" | "currencyCode" | "timezone" | "installed" | "installedAt" | "uninstalledAt" | "createdAt" | "updatedAt", ExtArgs["result"]["shop"]>
  export type ShopInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    images?: boolean | Shop$imagesArgs<ExtArgs>
    optimizationJobs?: boolean | Shop$optimizationJobsArgs<ExtArgs>
    products?: boolean | Shop$productsArgs<ExtArgs>
    settings?: boolean | Shop$settingsArgs<ExtArgs>
    subscription?: boolean | Shop$subscriptionArgs<ExtArgs>
    billingEvents?: boolean | Shop$billingEventsArgs<ExtArgs>
    _count?: boolean | ShopCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type ShopIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type ShopIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $ShopPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Shop"
    objects: {
      images: Prisma.$ImagePayload<ExtArgs>[]
      optimizationJobs: Prisma.$OptimizationJobPayload<ExtArgs>[]
      products: Prisma.$ProductPayload<ExtArgs>[]
      settings: Prisma.$ShopSettingsPayload<ExtArgs> | null
      subscription: Prisma.$SubscriptionPayload<ExtArgs> | null
      billingEvents: Prisma.$BillingEventPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shopifyDomain: string
      shopifyShopId: string | null
      name: string | null
      email: string | null
      currencyCode: string | null
      timezone: string | null
      installed: boolean
      installedAt: Date
      uninstalledAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["shop"]>
    composites: {}
  }

  type ShopGetPayload<S extends boolean | null | undefined | ShopDefaultArgs> = $Result.GetResult<Prisma.$ShopPayload, S>

  type ShopCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ShopFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ShopCountAggregateInputType | true
    }

  export interface ShopDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Shop'], meta: { name: 'Shop' } }
    /**
     * Find zero or one Shop that matches the filter.
     * @param {ShopFindUniqueArgs} args - Arguments to find a Shop
     * @example
     * // Get one Shop
     * const shop = await prisma.shop.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ShopFindUniqueArgs>(args: SelectSubset<T, ShopFindUniqueArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Shop that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ShopFindUniqueOrThrowArgs} args - Arguments to find a Shop
     * @example
     * // Get one Shop
     * const shop = await prisma.shop.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ShopFindUniqueOrThrowArgs>(args: SelectSubset<T, ShopFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Shop that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFindFirstArgs} args - Arguments to find a Shop
     * @example
     * // Get one Shop
     * const shop = await prisma.shop.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ShopFindFirstArgs>(args?: SelectSubset<T, ShopFindFirstArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Shop that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFindFirstOrThrowArgs} args - Arguments to find a Shop
     * @example
     * // Get one Shop
     * const shop = await prisma.shop.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ShopFindFirstOrThrowArgs>(args?: SelectSubset<T, ShopFindFirstOrThrowArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Shops that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Shops
     * const shops = await prisma.shop.findMany()
     * 
     * // Get first 10 Shops
     * const shops = await prisma.shop.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const shopWithIdOnly = await prisma.shop.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ShopFindManyArgs>(args?: SelectSubset<T, ShopFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Shop.
     * @param {ShopCreateArgs} args - Arguments to create a Shop.
     * @example
     * // Create one Shop
     * const Shop = await prisma.shop.create({
     *   data: {
     *     // ... data to create a Shop
     *   }
     * })
     * 
     */
    create<T extends ShopCreateArgs>(args: SelectSubset<T, ShopCreateArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Shops.
     * @param {ShopCreateManyArgs} args - Arguments to create many Shops.
     * @example
     * // Create many Shops
     * const shop = await prisma.shop.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ShopCreateManyArgs>(args?: SelectSubset<T, ShopCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Shops and returns the data saved in the database.
     * @param {ShopCreateManyAndReturnArgs} args - Arguments to create many Shops.
     * @example
     * // Create many Shops
     * const shop = await prisma.shop.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Shops and only return the `id`
     * const shopWithIdOnly = await prisma.shop.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ShopCreateManyAndReturnArgs>(args?: SelectSubset<T, ShopCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Shop.
     * @param {ShopDeleteArgs} args - Arguments to delete one Shop.
     * @example
     * // Delete one Shop
     * const Shop = await prisma.shop.delete({
     *   where: {
     *     // ... filter to delete one Shop
     *   }
     * })
     * 
     */
    delete<T extends ShopDeleteArgs>(args: SelectSubset<T, ShopDeleteArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Shop.
     * @param {ShopUpdateArgs} args - Arguments to update one Shop.
     * @example
     * // Update one Shop
     * const shop = await prisma.shop.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ShopUpdateArgs>(args: SelectSubset<T, ShopUpdateArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Shops.
     * @param {ShopDeleteManyArgs} args - Arguments to filter Shops to delete.
     * @example
     * // Delete a few Shops
     * const { count } = await prisma.shop.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ShopDeleteManyArgs>(args?: SelectSubset<T, ShopDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Shops.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Shops
     * const shop = await prisma.shop.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ShopUpdateManyArgs>(args: SelectSubset<T, ShopUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Shops and returns the data updated in the database.
     * @param {ShopUpdateManyAndReturnArgs} args - Arguments to update many Shops.
     * @example
     * // Update many Shops
     * const shop = await prisma.shop.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Shops and only return the `id`
     * const shopWithIdOnly = await prisma.shop.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ShopUpdateManyAndReturnArgs>(args: SelectSubset<T, ShopUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Shop.
     * @param {ShopUpsertArgs} args - Arguments to update or create a Shop.
     * @example
     * // Update or create a Shop
     * const shop = await prisma.shop.upsert({
     *   create: {
     *     // ... data to create a Shop
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Shop we want to update
     *   }
     * })
     */
    upsert<T extends ShopUpsertArgs>(args: SelectSubset<T, ShopUpsertArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Shops.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopCountArgs} args - Arguments to filter Shops to count.
     * @example
     * // Count the number of Shops
     * const count = await prisma.shop.count({
     *   where: {
     *     // ... the filter for the Shops we want to count
     *   }
     * })
    **/
    count<T extends ShopCountArgs>(
      args?: Subset<T, ShopCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ShopCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Shop.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ShopAggregateArgs>(args: Subset<T, ShopAggregateArgs>): Prisma.PrismaPromise<GetShopAggregateType<T>>

    /**
     * Group by Shop.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ShopGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ShopGroupByArgs['orderBy'] }
        : { orderBy?: ShopGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ShopGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetShopGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Shop model
   */
  readonly fields: ShopFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Shop.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ShopClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    images<T extends Shop$imagesArgs<ExtArgs> = {}>(args?: Subset<T, Shop$imagesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    optimizationJobs<T extends Shop$optimizationJobsArgs<ExtArgs> = {}>(args?: Subset<T, Shop$optimizationJobsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    products<T extends Shop$productsArgs<ExtArgs> = {}>(args?: Subset<T, Shop$productsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    settings<T extends Shop$settingsArgs<ExtArgs> = {}>(args?: Subset<T, Shop$settingsArgs<ExtArgs>>): Prisma__ShopSettingsClient<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    subscription<T extends Shop$subscriptionArgs<ExtArgs> = {}>(args?: Subset<T, Shop$subscriptionArgs<ExtArgs>>): Prisma__SubscriptionClient<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    billingEvents<T extends Shop$billingEventsArgs<ExtArgs> = {}>(args?: Subset<T, Shop$billingEventsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Shop model
   */
  interface ShopFieldRefs {
    readonly id: FieldRef<"Shop", 'String'>
    readonly shopifyDomain: FieldRef<"Shop", 'String'>
    readonly shopifyShopId: FieldRef<"Shop", 'String'>
    readonly name: FieldRef<"Shop", 'String'>
    readonly email: FieldRef<"Shop", 'String'>
    readonly currencyCode: FieldRef<"Shop", 'String'>
    readonly timezone: FieldRef<"Shop", 'String'>
    readonly installed: FieldRef<"Shop", 'Boolean'>
    readonly installedAt: FieldRef<"Shop", 'DateTime'>
    readonly uninstalledAt: FieldRef<"Shop", 'DateTime'>
    readonly createdAt: FieldRef<"Shop", 'DateTime'>
    readonly updatedAt: FieldRef<"Shop", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Shop findUnique
   */
  export type ShopFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter, which Shop to fetch.
     */
    where: ShopWhereUniqueInput
  }

  /**
   * Shop findUniqueOrThrow
   */
  export type ShopFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter, which Shop to fetch.
     */
    where: ShopWhereUniqueInput
  }

  /**
   * Shop findFirst
   */
  export type ShopFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter, which Shop to fetch.
     */
    where?: ShopWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Shops to fetch.
     */
    orderBy?: ShopOrderByWithRelationInput | ShopOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Shops.
     */
    cursor?: ShopWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Shops from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Shops.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Shops.
     */
    distinct?: ShopScalarFieldEnum | ShopScalarFieldEnum[]
  }

  /**
   * Shop findFirstOrThrow
   */
  export type ShopFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter, which Shop to fetch.
     */
    where?: ShopWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Shops to fetch.
     */
    orderBy?: ShopOrderByWithRelationInput | ShopOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Shops.
     */
    cursor?: ShopWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Shops from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Shops.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Shops.
     */
    distinct?: ShopScalarFieldEnum | ShopScalarFieldEnum[]
  }

  /**
   * Shop findMany
   */
  export type ShopFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter, which Shops to fetch.
     */
    where?: ShopWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Shops to fetch.
     */
    orderBy?: ShopOrderByWithRelationInput | ShopOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Shops.
     */
    cursor?: ShopWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Shops from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Shops.
     */
    skip?: number
    distinct?: ShopScalarFieldEnum | ShopScalarFieldEnum[]
  }

  /**
   * Shop create
   */
  export type ShopCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * The data needed to create a Shop.
     */
    data: XOR<ShopCreateInput, ShopUncheckedCreateInput>
  }

  /**
   * Shop createMany
   */
  export type ShopCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Shops.
     */
    data: ShopCreateManyInput | ShopCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Shop createManyAndReturn
   */
  export type ShopCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * The data used to create many Shops.
     */
    data: ShopCreateManyInput | ShopCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Shop update
   */
  export type ShopUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * The data needed to update a Shop.
     */
    data: XOR<ShopUpdateInput, ShopUncheckedUpdateInput>
    /**
     * Choose, which Shop to update.
     */
    where: ShopWhereUniqueInput
  }

  /**
   * Shop updateMany
   */
  export type ShopUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Shops.
     */
    data: XOR<ShopUpdateManyMutationInput, ShopUncheckedUpdateManyInput>
    /**
     * Filter which Shops to update
     */
    where?: ShopWhereInput
    /**
     * Limit how many Shops to update.
     */
    limit?: number
  }

  /**
   * Shop updateManyAndReturn
   */
  export type ShopUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * The data used to update Shops.
     */
    data: XOR<ShopUpdateManyMutationInput, ShopUncheckedUpdateManyInput>
    /**
     * Filter which Shops to update
     */
    where?: ShopWhereInput
    /**
     * Limit how many Shops to update.
     */
    limit?: number
  }

  /**
   * Shop upsert
   */
  export type ShopUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * The filter to search for the Shop to update in case it exists.
     */
    where: ShopWhereUniqueInput
    /**
     * In case the Shop found by the `where` argument doesn't exist, create a new Shop with this data.
     */
    create: XOR<ShopCreateInput, ShopUncheckedCreateInput>
    /**
     * In case the Shop was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ShopUpdateInput, ShopUncheckedUpdateInput>
  }

  /**
   * Shop delete
   */
  export type ShopDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter which Shop to delete.
     */
    where: ShopWhereUniqueInput
  }

  /**
   * Shop deleteMany
   */
  export type ShopDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Shops to delete
     */
    where?: ShopWhereInput
    /**
     * Limit how many Shops to delete.
     */
    limit?: number
  }

  /**
   * Shop.images
   */
  export type Shop$imagesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
    where?: ImageWhereInput
    orderBy?: ImageOrderByWithRelationInput | ImageOrderByWithRelationInput[]
    cursor?: ImageWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ImageScalarFieldEnum | ImageScalarFieldEnum[]
  }

  /**
   * Shop.optimizationJobs
   */
  export type Shop$optimizationJobsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    where?: OptimizationJobWhereInput
    orderBy?: OptimizationJobOrderByWithRelationInput | OptimizationJobOrderByWithRelationInput[]
    cursor?: OptimizationJobWhereUniqueInput
    take?: number
    skip?: number
    distinct?: OptimizationJobScalarFieldEnum | OptimizationJobScalarFieldEnum[]
  }

  /**
   * Shop.products
   */
  export type Shop$productsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductInclude<ExtArgs> | null
    where?: ProductWhereInput
    orderBy?: ProductOrderByWithRelationInput | ProductOrderByWithRelationInput[]
    cursor?: ProductWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ProductScalarFieldEnum | ProductScalarFieldEnum[]
  }

  /**
   * Shop.settings
   */
  export type Shop$settingsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsInclude<ExtArgs> | null
    where?: ShopSettingsWhereInput
  }

  /**
   * Shop.subscription
   */
  export type Shop$subscriptionArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionInclude<ExtArgs> | null
    where?: SubscriptionWhereInput
  }

  /**
   * Shop.billingEvents
   */
  export type Shop$billingEventsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventInclude<ExtArgs> | null
    where?: BillingEventWhereInput
    orderBy?: BillingEventOrderByWithRelationInput | BillingEventOrderByWithRelationInput[]
    cursor?: BillingEventWhereUniqueInput
    take?: number
    skip?: number
    distinct?: BillingEventScalarFieldEnum | BillingEventScalarFieldEnum[]
  }

  /**
   * Shop without action
   */
  export type ShopDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
  }


  /**
   * Model Product
   */

  export type AggregateProduct = {
    _count: ProductCountAggregateOutputType | null
    _avg: ProductAvgAggregateOutputType | null
    _sum: ProductSumAggregateOutputType | null
    _min: ProductMinAggregateOutputType | null
    _max: ProductMaxAggregateOutputType | null
  }

  export type ProductAvgAggregateOutputType = {
    imageCount: number | null
  }

  export type ProductSumAggregateOutputType = {
    imageCount: number | null
  }

  export type ProductMinAggregateOutputType = {
    id: string | null
    shopId: string | null
    shopifyProductId: string | null
    title: string | null
    handle: string | null
    status: string | null
    vendor: string | null
    productType: string | null
    lastSyncedAt: Date | null
    imageCount: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ProductMaxAggregateOutputType = {
    id: string | null
    shopId: string | null
    shopifyProductId: string | null
    title: string | null
    handle: string | null
    status: string | null
    vendor: string | null
    productType: string | null
    lastSyncedAt: Date | null
    imageCount: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ProductCountAggregateOutputType = {
    id: number
    shopId: number
    shopifyProductId: number
    title: number
    handle: number
    status: number
    vendor: number
    productType: number
    lastSyncedAt: number
    imageCount: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ProductAvgAggregateInputType = {
    imageCount?: true
  }

  export type ProductSumAggregateInputType = {
    imageCount?: true
  }

  export type ProductMinAggregateInputType = {
    id?: true
    shopId?: true
    shopifyProductId?: true
    title?: true
    handle?: true
    status?: true
    vendor?: true
    productType?: true
    lastSyncedAt?: true
    imageCount?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ProductMaxAggregateInputType = {
    id?: true
    shopId?: true
    shopifyProductId?: true
    title?: true
    handle?: true
    status?: true
    vendor?: true
    productType?: true
    lastSyncedAt?: true
    imageCount?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ProductCountAggregateInputType = {
    id?: true
    shopId?: true
    shopifyProductId?: true
    title?: true
    handle?: true
    status?: true
    vendor?: true
    productType?: true
    lastSyncedAt?: true
    imageCount?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ProductAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Product to aggregate.
     */
    where?: ProductWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Products to fetch.
     */
    orderBy?: ProductOrderByWithRelationInput | ProductOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ProductWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Products from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Products.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Products
    **/
    _count?: true | ProductCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ProductAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ProductSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ProductMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ProductMaxAggregateInputType
  }

  export type GetProductAggregateType<T extends ProductAggregateArgs> = {
        [P in keyof T & keyof AggregateProduct]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateProduct[P]>
      : GetScalarType<T[P], AggregateProduct[P]>
  }




  export type ProductGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ProductWhereInput
    orderBy?: ProductOrderByWithAggregationInput | ProductOrderByWithAggregationInput[]
    by: ProductScalarFieldEnum[] | ProductScalarFieldEnum
    having?: ProductScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ProductCountAggregateInputType | true
    _avg?: ProductAvgAggregateInputType
    _sum?: ProductSumAggregateInputType
    _min?: ProductMinAggregateInputType
    _max?: ProductMaxAggregateInputType
  }

  export type ProductGroupByOutputType = {
    id: string
    shopId: string
    shopifyProductId: string
    title: string
    handle: string | null
    status: string | null
    vendor: string | null
    productType: string | null
    lastSyncedAt: Date | null
    imageCount: number
    createdAt: Date
    updatedAt: Date
    _count: ProductCountAggregateOutputType | null
    _avg: ProductAvgAggregateOutputType | null
    _sum: ProductSumAggregateOutputType | null
    _min: ProductMinAggregateOutputType | null
    _max: ProductMaxAggregateOutputType | null
  }

  type GetProductGroupByPayload<T extends ProductGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ProductGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ProductGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ProductGroupByOutputType[P]>
            : GetScalarType<T[P], ProductGroupByOutputType[P]>
        }
      >
    >


  export type ProductSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    shopifyProductId?: boolean
    title?: boolean
    handle?: boolean
    status?: boolean
    vendor?: boolean
    productType?: boolean
    lastSyncedAt?: boolean
    imageCount?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    images?: boolean | Product$imagesArgs<ExtArgs>
    optimizationJobs?: boolean | Product$optimizationJobsArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
    _count?: boolean | ProductCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["product"]>

  export type ProductSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    shopifyProductId?: boolean
    title?: boolean
    handle?: boolean
    status?: boolean
    vendor?: boolean
    productType?: boolean
    lastSyncedAt?: boolean
    imageCount?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["product"]>

  export type ProductSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    shopifyProductId?: boolean
    title?: boolean
    handle?: boolean
    status?: boolean
    vendor?: boolean
    productType?: boolean
    lastSyncedAt?: boolean
    imageCount?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["product"]>

  export type ProductSelectScalar = {
    id?: boolean
    shopId?: boolean
    shopifyProductId?: boolean
    title?: boolean
    handle?: boolean
    status?: boolean
    vendor?: boolean
    productType?: boolean
    lastSyncedAt?: boolean
    imageCount?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ProductOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shopId" | "shopifyProductId" | "title" | "handle" | "status" | "vendor" | "productType" | "lastSyncedAt" | "imageCount" | "createdAt" | "updatedAt", ExtArgs["result"]["product"]>
  export type ProductInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    images?: boolean | Product$imagesArgs<ExtArgs>
    optimizationJobs?: boolean | Product$optimizationJobsArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
    _count?: boolean | ProductCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type ProductIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type ProductIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }

  export type $ProductPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Product"
    objects: {
      images: Prisma.$ImagePayload<ExtArgs>[]
      optimizationJobs: Prisma.$OptimizationJobPayload<ExtArgs>[]
      shop: Prisma.$ShopPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shopId: string
      shopifyProductId: string
      title: string
      handle: string | null
      status: string | null
      vendor: string | null
      productType: string | null
      lastSyncedAt: Date | null
      imageCount: number
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["product"]>
    composites: {}
  }

  type ProductGetPayload<S extends boolean | null | undefined | ProductDefaultArgs> = $Result.GetResult<Prisma.$ProductPayload, S>

  type ProductCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ProductFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ProductCountAggregateInputType | true
    }

  export interface ProductDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Product'], meta: { name: 'Product' } }
    /**
     * Find zero or one Product that matches the filter.
     * @param {ProductFindUniqueArgs} args - Arguments to find a Product
     * @example
     * // Get one Product
     * const product = await prisma.product.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ProductFindUniqueArgs>(args: SelectSubset<T, ProductFindUniqueArgs<ExtArgs>>): Prisma__ProductClient<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Product that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ProductFindUniqueOrThrowArgs} args - Arguments to find a Product
     * @example
     * // Get one Product
     * const product = await prisma.product.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ProductFindUniqueOrThrowArgs>(args: SelectSubset<T, ProductFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ProductClient<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Product that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProductFindFirstArgs} args - Arguments to find a Product
     * @example
     * // Get one Product
     * const product = await prisma.product.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ProductFindFirstArgs>(args?: SelectSubset<T, ProductFindFirstArgs<ExtArgs>>): Prisma__ProductClient<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Product that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProductFindFirstOrThrowArgs} args - Arguments to find a Product
     * @example
     * // Get one Product
     * const product = await prisma.product.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ProductFindFirstOrThrowArgs>(args?: SelectSubset<T, ProductFindFirstOrThrowArgs<ExtArgs>>): Prisma__ProductClient<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Products that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProductFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Products
     * const products = await prisma.product.findMany()
     * 
     * // Get first 10 Products
     * const products = await prisma.product.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const productWithIdOnly = await prisma.product.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ProductFindManyArgs>(args?: SelectSubset<T, ProductFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Product.
     * @param {ProductCreateArgs} args - Arguments to create a Product.
     * @example
     * // Create one Product
     * const Product = await prisma.product.create({
     *   data: {
     *     // ... data to create a Product
     *   }
     * })
     * 
     */
    create<T extends ProductCreateArgs>(args: SelectSubset<T, ProductCreateArgs<ExtArgs>>): Prisma__ProductClient<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Products.
     * @param {ProductCreateManyArgs} args - Arguments to create many Products.
     * @example
     * // Create many Products
     * const product = await prisma.product.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ProductCreateManyArgs>(args?: SelectSubset<T, ProductCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Products and returns the data saved in the database.
     * @param {ProductCreateManyAndReturnArgs} args - Arguments to create many Products.
     * @example
     * // Create many Products
     * const product = await prisma.product.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Products and only return the `id`
     * const productWithIdOnly = await prisma.product.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ProductCreateManyAndReturnArgs>(args?: SelectSubset<T, ProductCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Product.
     * @param {ProductDeleteArgs} args - Arguments to delete one Product.
     * @example
     * // Delete one Product
     * const Product = await prisma.product.delete({
     *   where: {
     *     // ... filter to delete one Product
     *   }
     * })
     * 
     */
    delete<T extends ProductDeleteArgs>(args: SelectSubset<T, ProductDeleteArgs<ExtArgs>>): Prisma__ProductClient<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Product.
     * @param {ProductUpdateArgs} args - Arguments to update one Product.
     * @example
     * // Update one Product
     * const product = await prisma.product.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ProductUpdateArgs>(args: SelectSubset<T, ProductUpdateArgs<ExtArgs>>): Prisma__ProductClient<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Products.
     * @param {ProductDeleteManyArgs} args - Arguments to filter Products to delete.
     * @example
     * // Delete a few Products
     * const { count } = await prisma.product.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ProductDeleteManyArgs>(args?: SelectSubset<T, ProductDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Products.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProductUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Products
     * const product = await prisma.product.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ProductUpdateManyArgs>(args: SelectSubset<T, ProductUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Products and returns the data updated in the database.
     * @param {ProductUpdateManyAndReturnArgs} args - Arguments to update many Products.
     * @example
     * // Update many Products
     * const product = await prisma.product.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Products and only return the `id`
     * const productWithIdOnly = await prisma.product.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ProductUpdateManyAndReturnArgs>(args: SelectSubset<T, ProductUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Product.
     * @param {ProductUpsertArgs} args - Arguments to update or create a Product.
     * @example
     * // Update or create a Product
     * const product = await prisma.product.upsert({
     *   create: {
     *     // ... data to create a Product
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Product we want to update
     *   }
     * })
     */
    upsert<T extends ProductUpsertArgs>(args: SelectSubset<T, ProductUpsertArgs<ExtArgs>>): Prisma__ProductClient<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Products.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProductCountArgs} args - Arguments to filter Products to count.
     * @example
     * // Count the number of Products
     * const count = await prisma.product.count({
     *   where: {
     *     // ... the filter for the Products we want to count
     *   }
     * })
    **/
    count<T extends ProductCountArgs>(
      args?: Subset<T, ProductCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ProductCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Product.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProductAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ProductAggregateArgs>(args: Subset<T, ProductAggregateArgs>): Prisma.PrismaPromise<GetProductAggregateType<T>>

    /**
     * Group by Product.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProductGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ProductGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ProductGroupByArgs['orderBy'] }
        : { orderBy?: ProductGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ProductGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProductGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Product model
   */
  readonly fields: ProductFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Product.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ProductClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    images<T extends Product$imagesArgs<ExtArgs> = {}>(args?: Subset<T, Product$imagesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    optimizationJobs<T extends Product$optimizationJobsArgs<ExtArgs> = {}>(args?: Subset<T, Product$optimizationJobsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    shop<T extends ShopDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ShopDefaultArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Product model
   */
  interface ProductFieldRefs {
    readonly id: FieldRef<"Product", 'String'>
    readonly shopId: FieldRef<"Product", 'String'>
    readonly shopifyProductId: FieldRef<"Product", 'String'>
    readonly title: FieldRef<"Product", 'String'>
    readonly handle: FieldRef<"Product", 'String'>
    readonly status: FieldRef<"Product", 'String'>
    readonly vendor: FieldRef<"Product", 'String'>
    readonly productType: FieldRef<"Product", 'String'>
    readonly lastSyncedAt: FieldRef<"Product", 'DateTime'>
    readonly imageCount: FieldRef<"Product", 'Int'>
    readonly createdAt: FieldRef<"Product", 'DateTime'>
    readonly updatedAt: FieldRef<"Product", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Product findUnique
   */
  export type ProductFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductInclude<ExtArgs> | null
    /**
     * Filter, which Product to fetch.
     */
    where: ProductWhereUniqueInput
  }

  /**
   * Product findUniqueOrThrow
   */
  export type ProductFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductInclude<ExtArgs> | null
    /**
     * Filter, which Product to fetch.
     */
    where: ProductWhereUniqueInput
  }

  /**
   * Product findFirst
   */
  export type ProductFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductInclude<ExtArgs> | null
    /**
     * Filter, which Product to fetch.
     */
    where?: ProductWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Products to fetch.
     */
    orderBy?: ProductOrderByWithRelationInput | ProductOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Products.
     */
    cursor?: ProductWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Products from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Products.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Products.
     */
    distinct?: ProductScalarFieldEnum | ProductScalarFieldEnum[]
  }

  /**
   * Product findFirstOrThrow
   */
  export type ProductFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductInclude<ExtArgs> | null
    /**
     * Filter, which Product to fetch.
     */
    where?: ProductWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Products to fetch.
     */
    orderBy?: ProductOrderByWithRelationInput | ProductOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Products.
     */
    cursor?: ProductWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Products from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Products.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Products.
     */
    distinct?: ProductScalarFieldEnum | ProductScalarFieldEnum[]
  }

  /**
   * Product findMany
   */
  export type ProductFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductInclude<ExtArgs> | null
    /**
     * Filter, which Products to fetch.
     */
    where?: ProductWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Products to fetch.
     */
    orderBy?: ProductOrderByWithRelationInput | ProductOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Products.
     */
    cursor?: ProductWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Products from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Products.
     */
    skip?: number
    distinct?: ProductScalarFieldEnum | ProductScalarFieldEnum[]
  }

  /**
   * Product create
   */
  export type ProductCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductInclude<ExtArgs> | null
    /**
     * The data needed to create a Product.
     */
    data: XOR<ProductCreateInput, ProductUncheckedCreateInput>
  }

  /**
   * Product createMany
   */
  export type ProductCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Products.
     */
    data: ProductCreateManyInput | ProductCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Product createManyAndReturn
   */
  export type ProductCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * The data used to create many Products.
     */
    data: ProductCreateManyInput | ProductCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Product update
   */
  export type ProductUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductInclude<ExtArgs> | null
    /**
     * The data needed to update a Product.
     */
    data: XOR<ProductUpdateInput, ProductUncheckedUpdateInput>
    /**
     * Choose, which Product to update.
     */
    where: ProductWhereUniqueInput
  }

  /**
   * Product updateMany
   */
  export type ProductUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Products.
     */
    data: XOR<ProductUpdateManyMutationInput, ProductUncheckedUpdateManyInput>
    /**
     * Filter which Products to update
     */
    where?: ProductWhereInput
    /**
     * Limit how many Products to update.
     */
    limit?: number
  }

  /**
   * Product updateManyAndReturn
   */
  export type ProductUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * The data used to update Products.
     */
    data: XOR<ProductUpdateManyMutationInput, ProductUncheckedUpdateManyInput>
    /**
     * Filter which Products to update
     */
    where?: ProductWhereInput
    /**
     * Limit how many Products to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Product upsert
   */
  export type ProductUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductInclude<ExtArgs> | null
    /**
     * The filter to search for the Product to update in case it exists.
     */
    where: ProductWhereUniqueInput
    /**
     * In case the Product found by the `where` argument doesn't exist, create a new Product with this data.
     */
    create: XOR<ProductCreateInput, ProductUncheckedCreateInput>
    /**
     * In case the Product was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ProductUpdateInput, ProductUncheckedUpdateInput>
  }

  /**
   * Product delete
   */
  export type ProductDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductInclude<ExtArgs> | null
    /**
     * Filter which Product to delete.
     */
    where: ProductWhereUniqueInput
  }

  /**
   * Product deleteMany
   */
  export type ProductDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Products to delete
     */
    where?: ProductWhereInput
    /**
     * Limit how many Products to delete.
     */
    limit?: number
  }

  /**
   * Product.images
   */
  export type Product$imagesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
    where?: ImageWhereInput
    orderBy?: ImageOrderByWithRelationInput | ImageOrderByWithRelationInput[]
    cursor?: ImageWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ImageScalarFieldEnum | ImageScalarFieldEnum[]
  }

  /**
   * Product.optimizationJobs
   */
  export type Product$optimizationJobsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    where?: OptimizationJobWhereInput
    orderBy?: OptimizationJobOrderByWithRelationInput | OptimizationJobOrderByWithRelationInput[]
    cursor?: OptimizationJobWhereUniqueInput
    take?: number
    skip?: number
    distinct?: OptimizationJobScalarFieldEnum | OptimizationJobScalarFieldEnum[]
  }

  /**
   * Product without action
   */
  export type ProductDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Product
     */
    select?: ProductSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Product
     */
    omit?: ProductOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProductInclude<ExtArgs> | null
  }


  /**
   * Model Image
   */

  export type AggregateImage = {
    _count: ImageCountAggregateOutputType | null
    _avg: ImageAvgAggregateOutputType | null
    _sum: ImageSumAggregateOutputType | null
    _min: ImageMinAggregateOutputType | null
    _max: ImageMaxAggregateOutputType | null
  }

  export type ImageAvgAggregateOutputType = {
    originalWidth: number | null
    originalHeight: number | null
    originalSizeBytes: number | null
    optimizedWidth: number | null
    optimizedHeight: number | null
    optimizedSizeBytes: number | null
    compressionPercent: number | null
    savedBytes: number | null
  }

  export type ImageSumAggregateOutputType = {
    originalWidth: number | null
    originalHeight: number | null
    originalSizeBytes: number | null
    optimizedWidth: number | null
    optimizedHeight: number | null
    optimizedSizeBytes: number | null
    compressionPercent: number | null
    savedBytes: number | null
  }

  export type ImageMinAggregateOutputType = {
    id: string | null
    shopId: string | null
    productId: string | null
    shopifyImageId: string | null
    shopifyMediaId: string | null
    originalUrl: string | null
    originalFileName: string | null
    originalFormat: string | null
    originalWidth: number | null
    originalHeight: number | null
    originalSizeBytes: number | null
    optimizedUrl: string | null
    optimizedFileName: string | null
    optimizedFormat: string | null
    optimizedWidth: number | null
    optimizedHeight: number | null
    optimizedSizeBytes: number | null
    compressionPercent: number | null
    savedBytes: number | null
    status: $Enums.ImageStatus | null
    optimizedAt: Date | null
    lastError: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ImageMaxAggregateOutputType = {
    id: string | null
    shopId: string | null
    productId: string | null
    shopifyImageId: string | null
    shopifyMediaId: string | null
    originalUrl: string | null
    originalFileName: string | null
    originalFormat: string | null
    originalWidth: number | null
    originalHeight: number | null
    originalSizeBytes: number | null
    optimizedUrl: string | null
    optimizedFileName: string | null
    optimizedFormat: string | null
    optimizedWidth: number | null
    optimizedHeight: number | null
    optimizedSizeBytes: number | null
    compressionPercent: number | null
    savedBytes: number | null
    status: $Enums.ImageStatus | null
    optimizedAt: Date | null
    lastError: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ImageCountAggregateOutputType = {
    id: number
    shopId: number
    productId: number
    shopifyImageId: number
    shopifyMediaId: number
    originalUrl: number
    originalFileName: number
    originalFormat: number
    originalWidth: number
    originalHeight: number
    originalSizeBytes: number
    optimizedUrl: number
    optimizedFileName: number
    optimizedFormat: number
    optimizedWidth: number
    optimizedHeight: number
    optimizedSizeBytes: number
    compressionPercent: number
    savedBytes: number
    status: number
    optimizedAt: number
    lastError: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ImageAvgAggregateInputType = {
    originalWidth?: true
    originalHeight?: true
    originalSizeBytes?: true
    optimizedWidth?: true
    optimizedHeight?: true
    optimizedSizeBytes?: true
    compressionPercent?: true
    savedBytes?: true
  }

  export type ImageSumAggregateInputType = {
    originalWidth?: true
    originalHeight?: true
    originalSizeBytes?: true
    optimizedWidth?: true
    optimizedHeight?: true
    optimizedSizeBytes?: true
    compressionPercent?: true
    savedBytes?: true
  }

  export type ImageMinAggregateInputType = {
    id?: true
    shopId?: true
    productId?: true
    shopifyImageId?: true
    shopifyMediaId?: true
    originalUrl?: true
    originalFileName?: true
    originalFormat?: true
    originalWidth?: true
    originalHeight?: true
    originalSizeBytes?: true
    optimizedUrl?: true
    optimizedFileName?: true
    optimizedFormat?: true
    optimizedWidth?: true
    optimizedHeight?: true
    optimizedSizeBytes?: true
    compressionPercent?: true
    savedBytes?: true
    status?: true
    optimizedAt?: true
    lastError?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ImageMaxAggregateInputType = {
    id?: true
    shopId?: true
    productId?: true
    shopifyImageId?: true
    shopifyMediaId?: true
    originalUrl?: true
    originalFileName?: true
    originalFormat?: true
    originalWidth?: true
    originalHeight?: true
    originalSizeBytes?: true
    optimizedUrl?: true
    optimizedFileName?: true
    optimizedFormat?: true
    optimizedWidth?: true
    optimizedHeight?: true
    optimizedSizeBytes?: true
    compressionPercent?: true
    savedBytes?: true
    status?: true
    optimizedAt?: true
    lastError?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ImageCountAggregateInputType = {
    id?: true
    shopId?: true
    productId?: true
    shopifyImageId?: true
    shopifyMediaId?: true
    originalUrl?: true
    originalFileName?: true
    originalFormat?: true
    originalWidth?: true
    originalHeight?: true
    originalSizeBytes?: true
    optimizedUrl?: true
    optimizedFileName?: true
    optimizedFormat?: true
    optimizedWidth?: true
    optimizedHeight?: true
    optimizedSizeBytes?: true
    compressionPercent?: true
    savedBytes?: true
    status?: true
    optimizedAt?: true
    lastError?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ImageAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Image to aggregate.
     */
    where?: ImageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Images to fetch.
     */
    orderBy?: ImageOrderByWithRelationInput | ImageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ImageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Images from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Images.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Images
    **/
    _count?: true | ImageCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ImageAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ImageSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ImageMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ImageMaxAggregateInputType
  }

  export type GetImageAggregateType<T extends ImageAggregateArgs> = {
        [P in keyof T & keyof AggregateImage]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateImage[P]>
      : GetScalarType<T[P], AggregateImage[P]>
  }




  export type ImageGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageWhereInput
    orderBy?: ImageOrderByWithAggregationInput | ImageOrderByWithAggregationInput[]
    by: ImageScalarFieldEnum[] | ImageScalarFieldEnum
    having?: ImageScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ImageCountAggregateInputType | true
    _avg?: ImageAvgAggregateInputType
    _sum?: ImageSumAggregateInputType
    _min?: ImageMinAggregateInputType
    _max?: ImageMaxAggregateInputType
  }

  export type ImageGroupByOutputType = {
    id: string
    shopId: string
    productId: string
    shopifyImageId: string
    shopifyMediaId: string | null
    originalUrl: string
    originalFileName: string | null
    originalFormat: string | null
    originalWidth: number | null
    originalHeight: number | null
    originalSizeBytes: number | null
    optimizedUrl: string | null
    optimizedFileName: string | null
    optimizedFormat: string | null
    optimizedWidth: number | null
    optimizedHeight: number | null
    optimizedSizeBytes: number | null
    compressionPercent: number | null
    savedBytes: number | null
    status: $Enums.ImageStatus
    optimizedAt: Date | null
    lastError: string | null
    createdAt: Date
    updatedAt: Date
    _count: ImageCountAggregateOutputType | null
    _avg: ImageAvgAggregateOutputType | null
    _sum: ImageSumAggregateOutputType | null
    _min: ImageMinAggregateOutputType | null
    _max: ImageMaxAggregateOutputType | null
  }

  type GetImageGroupByPayload<T extends ImageGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ImageGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ImageGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ImageGroupByOutputType[P]>
            : GetScalarType<T[P], ImageGroupByOutputType[P]>
        }
      >
    >


  export type ImageSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    productId?: boolean
    shopifyImageId?: boolean
    shopifyMediaId?: boolean
    originalUrl?: boolean
    originalFileName?: boolean
    originalFormat?: boolean
    originalWidth?: boolean
    originalHeight?: boolean
    originalSizeBytes?: boolean
    optimizedUrl?: boolean
    optimizedFileName?: boolean
    optimizedFormat?: boolean
    optimizedWidth?: boolean
    optimizedHeight?: boolean
    optimizedSizeBytes?: boolean
    compressionPercent?: boolean
    savedBytes?: boolean
    status?: boolean
    optimizedAt?: boolean
    lastError?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
    optimizationJobs?: boolean | Image$optimizationJobsArgs<ExtArgs>
    _count?: boolean | ImageCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["image"]>

  export type ImageSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    productId?: boolean
    shopifyImageId?: boolean
    shopifyMediaId?: boolean
    originalUrl?: boolean
    originalFileName?: boolean
    originalFormat?: boolean
    originalWidth?: boolean
    originalHeight?: boolean
    originalSizeBytes?: boolean
    optimizedUrl?: boolean
    optimizedFileName?: boolean
    optimizedFormat?: boolean
    optimizedWidth?: boolean
    optimizedHeight?: boolean
    optimizedSizeBytes?: boolean
    compressionPercent?: boolean
    savedBytes?: boolean
    status?: boolean
    optimizedAt?: boolean
    lastError?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["image"]>

  export type ImageSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    productId?: boolean
    shopifyImageId?: boolean
    shopifyMediaId?: boolean
    originalUrl?: boolean
    originalFileName?: boolean
    originalFormat?: boolean
    originalWidth?: boolean
    originalHeight?: boolean
    originalSizeBytes?: boolean
    optimizedUrl?: boolean
    optimizedFileName?: boolean
    optimizedFormat?: boolean
    optimizedWidth?: boolean
    optimizedHeight?: boolean
    optimizedSizeBytes?: boolean
    compressionPercent?: boolean
    savedBytes?: boolean
    status?: boolean
    optimizedAt?: boolean
    lastError?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["image"]>

  export type ImageSelectScalar = {
    id?: boolean
    shopId?: boolean
    productId?: boolean
    shopifyImageId?: boolean
    shopifyMediaId?: boolean
    originalUrl?: boolean
    originalFileName?: boolean
    originalFormat?: boolean
    originalWidth?: boolean
    originalHeight?: boolean
    originalSizeBytes?: boolean
    optimizedUrl?: boolean
    optimizedFileName?: boolean
    optimizedFormat?: boolean
    optimizedWidth?: boolean
    optimizedHeight?: boolean
    optimizedSizeBytes?: boolean
    compressionPercent?: boolean
    savedBytes?: boolean
    status?: boolean
    optimizedAt?: boolean
    lastError?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ImageOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shopId" | "productId" | "shopifyImageId" | "shopifyMediaId" | "originalUrl" | "originalFileName" | "originalFormat" | "originalWidth" | "originalHeight" | "originalSizeBytes" | "optimizedUrl" | "optimizedFileName" | "optimizedFormat" | "optimizedWidth" | "optimizedHeight" | "optimizedSizeBytes" | "compressionPercent" | "savedBytes" | "status" | "optimizedAt" | "lastError" | "createdAt" | "updatedAt", ExtArgs["result"]["image"]>
  export type ImageInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
    optimizationJobs?: boolean | Image$optimizationJobsArgs<ExtArgs>
    _count?: boolean | ImageCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type ImageIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type ImageIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }

  export type $ImagePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Image"
    objects: {
      product: Prisma.$ProductPayload<ExtArgs>
      shop: Prisma.$ShopPayload<ExtArgs>
      optimizationJobs: Prisma.$OptimizationJobPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shopId: string
      productId: string
      shopifyImageId: string
      shopifyMediaId: string | null
      originalUrl: string
      originalFileName: string | null
      originalFormat: string | null
      originalWidth: number | null
      originalHeight: number | null
      originalSizeBytes: number | null
      optimizedUrl: string | null
      optimizedFileName: string | null
      optimizedFormat: string | null
      optimizedWidth: number | null
      optimizedHeight: number | null
      optimizedSizeBytes: number | null
      compressionPercent: number | null
      savedBytes: number | null
      status: $Enums.ImageStatus
      optimizedAt: Date | null
      lastError: string | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["image"]>
    composites: {}
  }

  type ImageGetPayload<S extends boolean | null | undefined | ImageDefaultArgs> = $Result.GetResult<Prisma.$ImagePayload, S>

  type ImageCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ImageFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ImageCountAggregateInputType | true
    }

  export interface ImageDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Image'], meta: { name: 'Image' } }
    /**
     * Find zero or one Image that matches the filter.
     * @param {ImageFindUniqueArgs} args - Arguments to find a Image
     * @example
     * // Get one Image
     * const image = await prisma.image.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ImageFindUniqueArgs>(args: SelectSubset<T, ImageFindUniqueArgs<ExtArgs>>): Prisma__ImageClient<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Image that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ImageFindUniqueOrThrowArgs} args - Arguments to find a Image
     * @example
     * // Get one Image
     * const image = await prisma.image.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ImageFindUniqueOrThrowArgs>(args: SelectSubset<T, ImageFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ImageClient<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Image that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageFindFirstArgs} args - Arguments to find a Image
     * @example
     * // Get one Image
     * const image = await prisma.image.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ImageFindFirstArgs>(args?: SelectSubset<T, ImageFindFirstArgs<ExtArgs>>): Prisma__ImageClient<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Image that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageFindFirstOrThrowArgs} args - Arguments to find a Image
     * @example
     * // Get one Image
     * const image = await prisma.image.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ImageFindFirstOrThrowArgs>(args?: SelectSubset<T, ImageFindFirstOrThrowArgs<ExtArgs>>): Prisma__ImageClient<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Images that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Images
     * const images = await prisma.image.findMany()
     * 
     * // Get first 10 Images
     * const images = await prisma.image.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const imageWithIdOnly = await prisma.image.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ImageFindManyArgs>(args?: SelectSubset<T, ImageFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Image.
     * @param {ImageCreateArgs} args - Arguments to create a Image.
     * @example
     * // Create one Image
     * const Image = await prisma.image.create({
     *   data: {
     *     // ... data to create a Image
     *   }
     * })
     * 
     */
    create<T extends ImageCreateArgs>(args: SelectSubset<T, ImageCreateArgs<ExtArgs>>): Prisma__ImageClient<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Images.
     * @param {ImageCreateManyArgs} args - Arguments to create many Images.
     * @example
     * // Create many Images
     * const image = await prisma.image.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ImageCreateManyArgs>(args?: SelectSubset<T, ImageCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Images and returns the data saved in the database.
     * @param {ImageCreateManyAndReturnArgs} args - Arguments to create many Images.
     * @example
     * // Create many Images
     * const image = await prisma.image.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Images and only return the `id`
     * const imageWithIdOnly = await prisma.image.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ImageCreateManyAndReturnArgs>(args?: SelectSubset<T, ImageCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Image.
     * @param {ImageDeleteArgs} args - Arguments to delete one Image.
     * @example
     * // Delete one Image
     * const Image = await prisma.image.delete({
     *   where: {
     *     // ... filter to delete one Image
     *   }
     * })
     * 
     */
    delete<T extends ImageDeleteArgs>(args: SelectSubset<T, ImageDeleteArgs<ExtArgs>>): Prisma__ImageClient<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Image.
     * @param {ImageUpdateArgs} args - Arguments to update one Image.
     * @example
     * // Update one Image
     * const image = await prisma.image.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ImageUpdateArgs>(args: SelectSubset<T, ImageUpdateArgs<ExtArgs>>): Prisma__ImageClient<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Images.
     * @param {ImageDeleteManyArgs} args - Arguments to filter Images to delete.
     * @example
     * // Delete a few Images
     * const { count } = await prisma.image.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ImageDeleteManyArgs>(args?: SelectSubset<T, ImageDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Images.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Images
     * const image = await prisma.image.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ImageUpdateManyArgs>(args: SelectSubset<T, ImageUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Images and returns the data updated in the database.
     * @param {ImageUpdateManyAndReturnArgs} args - Arguments to update many Images.
     * @example
     * // Update many Images
     * const image = await prisma.image.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Images and only return the `id`
     * const imageWithIdOnly = await prisma.image.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ImageUpdateManyAndReturnArgs>(args: SelectSubset<T, ImageUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Image.
     * @param {ImageUpsertArgs} args - Arguments to update or create a Image.
     * @example
     * // Update or create a Image
     * const image = await prisma.image.upsert({
     *   create: {
     *     // ... data to create a Image
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Image we want to update
     *   }
     * })
     */
    upsert<T extends ImageUpsertArgs>(args: SelectSubset<T, ImageUpsertArgs<ExtArgs>>): Prisma__ImageClient<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Images.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageCountArgs} args - Arguments to filter Images to count.
     * @example
     * // Count the number of Images
     * const count = await prisma.image.count({
     *   where: {
     *     // ... the filter for the Images we want to count
     *   }
     * })
    **/
    count<T extends ImageCountArgs>(
      args?: Subset<T, ImageCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ImageCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Image.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ImageAggregateArgs>(args: Subset<T, ImageAggregateArgs>): Prisma.PrismaPromise<GetImageAggregateType<T>>

    /**
     * Group by Image.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ImageGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ImageGroupByArgs['orderBy'] }
        : { orderBy?: ImageGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ImageGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetImageGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Image model
   */
  readonly fields: ImageFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Image.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ImageClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    product<T extends ProductDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ProductDefaultArgs<ExtArgs>>): Prisma__ProductClient<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    shop<T extends ShopDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ShopDefaultArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    optimizationJobs<T extends Image$optimizationJobsArgs<ExtArgs> = {}>(args?: Subset<T, Image$optimizationJobsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Image model
   */
  interface ImageFieldRefs {
    readonly id: FieldRef<"Image", 'String'>
    readonly shopId: FieldRef<"Image", 'String'>
    readonly productId: FieldRef<"Image", 'String'>
    readonly shopifyImageId: FieldRef<"Image", 'String'>
    readonly shopifyMediaId: FieldRef<"Image", 'String'>
    readonly originalUrl: FieldRef<"Image", 'String'>
    readonly originalFileName: FieldRef<"Image", 'String'>
    readonly originalFormat: FieldRef<"Image", 'String'>
    readonly originalWidth: FieldRef<"Image", 'Int'>
    readonly originalHeight: FieldRef<"Image", 'Int'>
    readonly originalSizeBytes: FieldRef<"Image", 'Int'>
    readonly optimizedUrl: FieldRef<"Image", 'String'>
    readonly optimizedFileName: FieldRef<"Image", 'String'>
    readonly optimizedFormat: FieldRef<"Image", 'String'>
    readonly optimizedWidth: FieldRef<"Image", 'Int'>
    readonly optimizedHeight: FieldRef<"Image", 'Int'>
    readonly optimizedSizeBytes: FieldRef<"Image", 'Int'>
    readonly compressionPercent: FieldRef<"Image", 'Float'>
    readonly savedBytes: FieldRef<"Image", 'Int'>
    readonly status: FieldRef<"Image", 'ImageStatus'>
    readonly optimizedAt: FieldRef<"Image", 'DateTime'>
    readonly lastError: FieldRef<"Image", 'String'>
    readonly createdAt: FieldRef<"Image", 'DateTime'>
    readonly updatedAt: FieldRef<"Image", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Image findUnique
   */
  export type ImageFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
    /**
     * Filter, which Image to fetch.
     */
    where: ImageWhereUniqueInput
  }

  /**
   * Image findUniqueOrThrow
   */
  export type ImageFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
    /**
     * Filter, which Image to fetch.
     */
    where: ImageWhereUniqueInput
  }

  /**
   * Image findFirst
   */
  export type ImageFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
    /**
     * Filter, which Image to fetch.
     */
    where?: ImageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Images to fetch.
     */
    orderBy?: ImageOrderByWithRelationInput | ImageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Images.
     */
    cursor?: ImageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Images from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Images.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Images.
     */
    distinct?: ImageScalarFieldEnum | ImageScalarFieldEnum[]
  }

  /**
   * Image findFirstOrThrow
   */
  export type ImageFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
    /**
     * Filter, which Image to fetch.
     */
    where?: ImageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Images to fetch.
     */
    orderBy?: ImageOrderByWithRelationInput | ImageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Images.
     */
    cursor?: ImageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Images from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Images.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Images.
     */
    distinct?: ImageScalarFieldEnum | ImageScalarFieldEnum[]
  }

  /**
   * Image findMany
   */
  export type ImageFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
    /**
     * Filter, which Images to fetch.
     */
    where?: ImageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Images to fetch.
     */
    orderBy?: ImageOrderByWithRelationInput | ImageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Images.
     */
    cursor?: ImageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Images from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Images.
     */
    skip?: number
    distinct?: ImageScalarFieldEnum | ImageScalarFieldEnum[]
  }

  /**
   * Image create
   */
  export type ImageCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
    /**
     * The data needed to create a Image.
     */
    data: XOR<ImageCreateInput, ImageUncheckedCreateInput>
  }

  /**
   * Image createMany
   */
  export type ImageCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Images.
     */
    data: ImageCreateManyInput | ImageCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Image createManyAndReturn
   */
  export type ImageCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * The data used to create many Images.
     */
    data: ImageCreateManyInput | ImageCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Image update
   */
  export type ImageUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
    /**
     * The data needed to update a Image.
     */
    data: XOR<ImageUpdateInput, ImageUncheckedUpdateInput>
    /**
     * Choose, which Image to update.
     */
    where: ImageWhereUniqueInput
  }

  /**
   * Image updateMany
   */
  export type ImageUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Images.
     */
    data: XOR<ImageUpdateManyMutationInput, ImageUncheckedUpdateManyInput>
    /**
     * Filter which Images to update
     */
    where?: ImageWhereInput
    /**
     * Limit how many Images to update.
     */
    limit?: number
  }

  /**
   * Image updateManyAndReturn
   */
  export type ImageUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * The data used to update Images.
     */
    data: XOR<ImageUpdateManyMutationInput, ImageUncheckedUpdateManyInput>
    /**
     * Filter which Images to update
     */
    where?: ImageWhereInput
    /**
     * Limit how many Images to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Image upsert
   */
  export type ImageUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
    /**
     * The filter to search for the Image to update in case it exists.
     */
    where: ImageWhereUniqueInput
    /**
     * In case the Image found by the `where` argument doesn't exist, create a new Image with this data.
     */
    create: XOR<ImageCreateInput, ImageUncheckedCreateInput>
    /**
     * In case the Image was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ImageUpdateInput, ImageUncheckedUpdateInput>
  }

  /**
   * Image delete
   */
  export type ImageDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
    /**
     * Filter which Image to delete.
     */
    where: ImageWhereUniqueInput
  }

  /**
   * Image deleteMany
   */
  export type ImageDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Images to delete
     */
    where?: ImageWhereInput
    /**
     * Limit how many Images to delete.
     */
    limit?: number
  }

  /**
   * Image.optimizationJobs
   */
  export type Image$optimizationJobsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    where?: OptimizationJobWhereInput
    orderBy?: OptimizationJobOrderByWithRelationInput | OptimizationJobOrderByWithRelationInput[]
    cursor?: OptimizationJobWhereUniqueInput
    take?: number
    skip?: number
    distinct?: OptimizationJobScalarFieldEnum | OptimizationJobScalarFieldEnum[]
  }

  /**
   * Image without action
   */
  export type ImageDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Image
     */
    select?: ImageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Image
     */
    omit?: ImageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ImageInclude<ExtArgs> | null
  }


  /**
   * Model OptimizationJob
   */

  export type AggregateOptimizationJob = {
    _count: OptimizationJobCountAggregateOutputType | null
    _avg: OptimizationJobAvgAggregateOutputType | null
    _sum: OptimizationJobSumAggregateOutputType | null
    _min: OptimizationJobMinAggregateOutputType | null
    _max: OptimizationJobMaxAggregateOutputType | null
  }

  export type OptimizationJobAvgAggregateOutputType = {
    quality: number | null
    originalSizeBytes: number | null
    optimizedSizeBytes: number | null
    savedBytes: number | null
    compressionPercent: number | null
    retryCount: number | null
    maxRetries: number | null
  }

  export type OptimizationJobSumAggregateOutputType = {
    quality: number | null
    originalSizeBytes: number | null
    optimizedSizeBytes: number | null
    savedBytes: number | null
    compressionPercent: number | null
    retryCount: number | null
    maxRetries: number | null
  }

  export type OptimizationJobMinAggregateOutputType = {
    id: string | null
    shopId: string | null
    productId: string | null
    imageId: string | null
    status: $Enums.JobStatus | null
    targetFormat: string | null
    quality: number | null
    startedAt: Date | null
    completedAt: Date | null
    originalSizeBytes: number | null
    optimizedSizeBytes: number | null
    savedBytes: number | null
    compressionPercent: number | null
    errorMessage: string | null
    retryCount: number | null
    workerId: string | null
    leaseToken: string | null
    leaseExpiresAt: Date | null
    heartbeatAt: Date | null
    nextRunAt: Date | null
    maxRetries: number | null
    lastErrorAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type OptimizationJobMaxAggregateOutputType = {
    id: string | null
    shopId: string | null
    productId: string | null
    imageId: string | null
    status: $Enums.JobStatus | null
    targetFormat: string | null
    quality: number | null
    startedAt: Date | null
    completedAt: Date | null
    originalSizeBytes: number | null
    optimizedSizeBytes: number | null
    savedBytes: number | null
    compressionPercent: number | null
    errorMessage: string | null
    retryCount: number | null
    workerId: string | null
    leaseToken: string | null
    leaseExpiresAt: Date | null
    heartbeatAt: Date | null
    nextRunAt: Date | null
    maxRetries: number | null
    lastErrorAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type OptimizationJobCountAggregateOutputType = {
    id: number
    shopId: number
    productId: number
    imageId: number
    status: number
    targetFormat: number
    quality: number
    startedAt: number
    completedAt: number
    originalSizeBytes: number
    optimizedSizeBytes: number
    savedBytes: number
    compressionPercent: number
    errorMessage: number
    retryCount: number
    workerId: number
    leaseToken: number
    leaseExpiresAt: number
    heartbeatAt: number
    nextRunAt: number
    maxRetries: number
    lastErrorAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type OptimizationJobAvgAggregateInputType = {
    quality?: true
    originalSizeBytes?: true
    optimizedSizeBytes?: true
    savedBytes?: true
    compressionPercent?: true
    retryCount?: true
    maxRetries?: true
  }

  export type OptimizationJobSumAggregateInputType = {
    quality?: true
    originalSizeBytes?: true
    optimizedSizeBytes?: true
    savedBytes?: true
    compressionPercent?: true
    retryCount?: true
    maxRetries?: true
  }

  export type OptimizationJobMinAggregateInputType = {
    id?: true
    shopId?: true
    productId?: true
    imageId?: true
    status?: true
    targetFormat?: true
    quality?: true
    startedAt?: true
    completedAt?: true
    originalSizeBytes?: true
    optimizedSizeBytes?: true
    savedBytes?: true
    compressionPercent?: true
    errorMessage?: true
    retryCount?: true
    workerId?: true
    leaseToken?: true
    leaseExpiresAt?: true
    heartbeatAt?: true
    nextRunAt?: true
    maxRetries?: true
    lastErrorAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type OptimizationJobMaxAggregateInputType = {
    id?: true
    shopId?: true
    productId?: true
    imageId?: true
    status?: true
    targetFormat?: true
    quality?: true
    startedAt?: true
    completedAt?: true
    originalSizeBytes?: true
    optimizedSizeBytes?: true
    savedBytes?: true
    compressionPercent?: true
    errorMessage?: true
    retryCount?: true
    workerId?: true
    leaseToken?: true
    leaseExpiresAt?: true
    heartbeatAt?: true
    nextRunAt?: true
    maxRetries?: true
    lastErrorAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type OptimizationJobCountAggregateInputType = {
    id?: true
    shopId?: true
    productId?: true
    imageId?: true
    status?: true
    targetFormat?: true
    quality?: true
    startedAt?: true
    completedAt?: true
    originalSizeBytes?: true
    optimizedSizeBytes?: true
    savedBytes?: true
    compressionPercent?: true
    errorMessage?: true
    retryCount?: true
    workerId?: true
    leaseToken?: true
    leaseExpiresAt?: true
    heartbeatAt?: true
    nextRunAt?: true
    maxRetries?: true
    lastErrorAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type OptimizationJobAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which OptimizationJob to aggregate.
     */
    where?: OptimizationJobWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OptimizationJobs to fetch.
     */
    orderBy?: OptimizationJobOrderByWithRelationInput | OptimizationJobOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: OptimizationJobWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OptimizationJobs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OptimizationJobs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned OptimizationJobs
    **/
    _count?: true | OptimizationJobCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: OptimizationJobAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: OptimizationJobSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: OptimizationJobMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: OptimizationJobMaxAggregateInputType
  }

  export type GetOptimizationJobAggregateType<T extends OptimizationJobAggregateArgs> = {
        [P in keyof T & keyof AggregateOptimizationJob]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateOptimizationJob[P]>
      : GetScalarType<T[P], AggregateOptimizationJob[P]>
  }




  export type OptimizationJobGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: OptimizationJobWhereInput
    orderBy?: OptimizationJobOrderByWithAggregationInput | OptimizationJobOrderByWithAggregationInput[]
    by: OptimizationJobScalarFieldEnum[] | OptimizationJobScalarFieldEnum
    having?: OptimizationJobScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: OptimizationJobCountAggregateInputType | true
    _avg?: OptimizationJobAvgAggregateInputType
    _sum?: OptimizationJobSumAggregateInputType
    _min?: OptimizationJobMinAggregateInputType
    _max?: OptimizationJobMaxAggregateInputType
  }

  export type OptimizationJobGroupByOutputType = {
    id: string
    shopId: string
    productId: string
    imageId: string
    status: $Enums.JobStatus
    targetFormat: string | null
    quality: number | null
    startedAt: Date | null
    completedAt: Date | null
    originalSizeBytes: number | null
    optimizedSizeBytes: number | null
    savedBytes: number | null
    compressionPercent: number | null
    errorMessage: string | null
    retryCount: number
    workerId: string | null
    leaseToken: string | null
    leaseExpiresAt: Date | null
    heartbeatAt: Date | null
    nextRunAt: Date | null
    maxRetries: number
    lastErrorAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: OptimizationJobCountAggregateOutputType | null
    _avg: OptimizationJobAvgAggregateOutputType | null
    _sum: OptimizationJobSumAggregateOutputType | null
    _min: OptimizationJobMinAggregateOutputType | null
    _max: OptimizationJobMaxAggregateOutputType | null
  }

  type GetOptimizationJobGroupByPayload<T extends OptimizationJobGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<OptimizationJobGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof OptimizationJobGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], OptimizationJobGroupByOutputType[P]>
            : GetScalarType<T[P], OptimizationJobGroupByOutputType[P]>
        }
      >
    >


  export type OptimizationJobSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    productId?: boolean
    imageId?: boolean
    status?: boolean
    targetFormat?: boolean
    quality?: boolean
    startedAt?: boolean
    completedAt?: boolean
    originalSizeBytes?: boolean
    optimizedSizeBytes?: boolean
    savedBytes?: boolean
    compressionPercent?: boolean
    errorMessage?: boolean
    retryCount?: boolean
    workerId?: boolean
    leaseToken?: boolean
    leaseExpiresAt?: boolean
    heartbeatAt?: boolean
    nextRunAt?: boolean
    maxRetries?: boolean
    lastErrorAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    image?: boolean | ImageDefaultArgs<ExtArgs>
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["optimizationJob"]>

  export type OptimizationJobSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    productId?: boolean
    imageId?: boolean
    status?: boolean
    targetFormat?: boolean
    quality?: boolean
    startedAt?: boolean
    completedAt?: boolean
    originalSizeBytes?: boolean
    optimizedSizeBytes?: boolean
    savedBytes?: boolean
    compressionPercent?: boolean
    errorMessage?: boolean
    retryCount?: boolean
    workerId?: boolean
    leaseToken?: boolean
    leaseExpiresAt?: boolean
    heartbeatAt?: boolean
    nextRunAt?: boolean
    maxRetries?: boolean
    lastErrorAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    image?: boolean | ImageDefaultArgs<ExtArgs>
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["optimizationJob"]>

  export type OptimizationJobSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    productId?: boolean
    imageId?: boolean
    status?: boolean
    targetFormat?: boolean
    quality?: boolean
    startedAt?: boolean
    completedAt?: boolean
    originalSizeBytes?: boolean
    optimizedSizeBytes?: boolean
    savedBytes?: boolean
    compressionPercent?: boolean
    errorMessage?: boolean
    retryCount?: boolean
    workerId?: boolean
    leaseToken?: boolean
    leaseExpiresAt?: boolean
    heartbeatAt?: boolean
    nextRunAt?: boolean
    maxRetries?: boolean
    lastErrorAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    image?: boolean | ImageDefaultArgs<ExtArgs>
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["optimizationJob"]>

  export type OptimizationJobSelectScalar = {
    id?: boolean
    shopId?: boolean
    productId?: boolean
    imageId?: boolean
    status?: boolean
    targetFormat?: boolean
    quality?: boolean
    startedAt?: boolean
    completedAt?: boolean
    originalSizeBytes?: boolean
    optimizedSizeBytes?: boolean
    savedBytes?: boolean
    compressionPercent?: boolean
    errorMessage?: boolean
    retryCount?: boolean
    workerId?: boolean
    leaseToken?: boolean
    leaseExpiresAt?: boolean
    heartbeatAt?: boolean
    nextRunAt?: boolean
    maxRetries?: boolean
    lastErrorAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type OptimizationJobOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shopId" | "productId" | "imageId" | "status" | "targetFormat" | "quality" | "startedAt" | "completedAt" | "originalSizeBytes" | "optimizedSizeBytes" | "savedBytes" | "compressionPercent" | "errorMessage" | "retryCount" | "workerId" | "leaseToken" | "leaseExpiresAt" | "heartbeatAt" | "nextRunAt" | "maxRetries" | "lastErrorAt" | "createdAt" | "updatedAt", ExtArgs["result"]["optimizationJob"]>
  export type OptimizationJobInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    image?: boolean | ImageDefaultArgs<ExtArgs>
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type OptimizationJobIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    image?: boolean | ImageDefaultArgs<ExtArgs>
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type OptimizationJobIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    image?: boolean | ImageDefaultArgs<ExtArgs>
    product?: boolean | ProductDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }

  export type $OptimizationJobPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "OptimizationJob"
    objects: {
      image: Prisma.$ImagePayload<ExtArgs>
      product: Prisma.$ProductPayload<ExtArgs>
      shop: Prisma.$ShopPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shopId: string
      productId: string
      imageId: string
      status: $Enums.JobStatus
      targetFormat: string | null
      quality: number | null
      startedAt: Date | null
      completedAt: Date | null
      originalSizeBytes: number | null
      optimizedSizeBytes: number | null
      savedBytes: number | null
      compressionPercent: number | null
      errorMessage: string | null
      retryCount: number
      workerId: string | null
      leaseToken: string | null
      leaseExpiresAt: Date | null
      heartbeatAt: Date | null
      nextRunAt: Date | null
      maxRetries: number
      lastErrorAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["optimizationJob"]>
    composites: {}
  }

  type OptimizationJobGetPayload<S extends boolean | null | undefined | OptimizationJobDefaultArgs> = $Result.GetResult<Prisma.$OptimizationJobPayload, S>

  type OptimizationJobCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<OptimizationJobFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: OptimizationJobCountAggregateInputType | true
    }

  export interface OptimizationJobDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['OptimizationJob'], meta: { name: 'OptimizationJob' } }
    /**
     * Find zero or one OptimizationJob that matches the filter.
     * @param {OptimizationJobFindUniqueArgs} args - Arguments to find a OptimizationJob
     * @example
     * // Get one OptimizationJob
     * const optimizationJob = await prisma.optimizationJob.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends OptimizationJobFindUniqueArgs>(args: SelectSubset<T, OptimizationJobFindUniqueArgs<ExtArgs>>): Prisma__OptimizationJobClient<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one OptimizationJob that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {OptimizationJobFindUniqueOrThrowArgs} args - Arguments to find a OptimizationJob
     * @example
     * // Get one OptimizationJob
     * const optimizationJob = await prisma.optimizationJob.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends OptimizationJobFindUniqueOrThrowArgs>(args: SelectSubset<T, OptimizationJobFindUniqueOrThrowArgs<ExtArgs>>): Prisma__OptimizationJobClient<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first OptimizationJob that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationJobFindFirstArgs} args - Arguments to find a OptimizationJob
     * @example
     * // Get one OptimizationJob
     * const optimizationJob = await prisma.optimizationJob.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends OptimizationJobFindFirstArgs>(args?: SelectSubset<T, OptimizationJobFindFirstArgs<ExtArgs>>): Prisma__OptimizationJobClient<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first OptimizationJob that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationJobFindFirstOrThrowArgs} args - Arguments to find a OptimizationJob
     * @example
     * // Get one OptimizationJob
     * const optimizationJob = await prisma.optimizationJob.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends OptimizationJobFindFirstOrThrowArgs>(args?: SelectSubset<T, OptimizationJobFindFirstOrThrowArgs<ExtArgs>>): Prisma__OptimizationJobClient<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more OptimizationJobs that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationJobFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all OptimizationJobs
     * const optimizationJobs = await prisma.optimizationJob.findMany()
     * 
     * // Get first 10 OptimizationJobs
     * const optimizationJobs = await prisma.optimizationJob.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const optimizationJobWithIdOnly = await prisma.optimizationJob.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends OptimizationJobFindManyArgs>(args?: SelectSubset<T, OptimizationJobFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a OptimizationJob.
     * @param {OptimizationJobCreateArgs} args - Arguments to create a OptimizationJob.
     * @example
     * // Create one OptimizationJob
     * const OptimizationJob = await prisma.optimizationJob.create({
     *   data: {
     *     // ... data to create a OptimizationJob
     *   }
     * })
     * 
     */
    create<T extends OptimizationJobCreateArgs>(args: SelectSubset<T, OptimizationJobCreateArgs<ExtArgs>>): Prisma__OptimizationJobClient<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many OptimizationJobs.
     * @param {OptimizationJobCreateManyArgs} args - Arguments to create many OptimizationJobs.
     * @example
     * // Create many OptimizationJobs
     * const optimizationJob = await prisma.optimizationJob.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends OptimizationJobCreateManyArgs>(args?: SelectSubset<T, OptimizationJobCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many OptimizationJobs and returns the data saved in the database.
     * @param {OptimizationJobCreateManyAndReturnArgs} args - Arguments to create many OptimizationJobs.
     * @example
     * // Create many OptimizationJobs
     * const optimizationJob = await prisma.optimizationJob.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many OptimizationJobs and only return the `id`
     * const optimizationJobWithIdOnly = await prisma.optimizationJob.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends OptimizationJobCreateManyAndReturnArgs>(args?: SelectSubset<T, OptimizationJobCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a OptimizationJob.
     * @param {OptimizationJobDeleteArgs} args - Arguments to delete one OptimizationJob.
     * @example
     * // Delete one OptimizationJob
     * const OptimizationJob = await prisma.optimizationJob.delete({
     *   where: {
     *     // ... filter to delete one OptimizationJob
     *   }
     * })
     * 
     */
    delete<T extends OptimizationJobDeleteArgs>(args: SelectSubset<T, OptimizationJobDeleteArgs<ExtArgs>>): Prisma__OptimizationJobClient<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one OptimizationJob.
     * @param {OptimizationJobUpdateArgs} args - Arguments to update one OptimizationJob.
     * @example
     * // Update one OptimizationJob
     * const optimizationJob = await prisma.optimizationJob.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends OptimizationJobUpdateArgs>(args: SelectSubset<T, OptimizationJobUpdateArgs<ExtArgs>>): Prisma__OptimizationJobClient<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more OptimizationJobs.
     * @param {OptimizationJobDeleteManyArgs} args - Arguments to filter OptimizationJobs to delete.
     * @example
     * // Delete a few OptimizationJobs
     * const { count } = await prisma.optimizationJob.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends OptimizationJobDeleteManyArgs>(args?: SelectSubset<T, OptimizationJobDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more OptimizationJobs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationJobUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many OptimizationJobs
     * const optimizationJob = await prisma.optimizationJob.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends OptimizationJobUpdateManyArgs>(args: SelectSubset<T, OptimizationJobUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more OptimizationJobs and returns the data updated in the database.
     * @param {OptimizationJobUpdateManyAndReturnArgs} args - Arguments to update many OptimizationJobs.
     * @example
     * // Update many OptimizationJobs
     * const optimizationJob = await prisma.optimizationJob.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more OptimizationJobs and only return the `id`
     * const optimizationJobWithIdOnly = await prisma.optimizationJob.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends OptimizationJobUpdateManyAndReturnArgs>(args: SelectSubset<T, OptimizationJobUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one OptimizationJob.
     * @param {OptimizationJobUpsertArgs} args - Arguments to update or create a OptimizationJob.
     * @example
     * // Update or create a OptimizationJob
     * const optimizationJob = await prisma.optimizationJob.upsert({
     *   create: {
     *     // ... data to create a OptimizationJob
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the OptimizationJob we want to update
     *   }
     * })
     */
    upsert<T extends OptimizationJobUpsertArgs>(args: SelectSubset<T, OptimizationJobUpsertArgs<ExtArgs>>): Prisma__OptimizationJobClient<$Result.GetResult<Prisma.$OptimizationJobPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of OptimizationJobs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationJobCountArgs} args - Arguments to filter OptimizationJobs to count.
     * @example
     * // Count the number of OptimizationJobs
     * const count = await prisma.optimizationJob.count({
     *   where: {
     *     // ... the filter for the OptimizationJobs we want to count
     *   }
     * })
    **/
    count<T extends OptimizationJobCountArgs>(
      args?: Subset<T, OptimizationJobCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], OptimizationJobCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a OptimizationJob.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationJobAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends OptimizationJobAggregateArgs>(args: Subset<T, OptimizationJobAggregateArgs>): Prisma.PrismaPromise<GetOptimizationJobAggregateType<T>>

    /**
     * Group by OptimizationJob.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationJobGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends OptimizationJobGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: OptimizationJobGroupByArgs['orderBy'] }
        : { orderBy?: OptimizationJobGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, OptimizationJobGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetOptimizationJobGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the OptimizationJob model
   */
  readonly fields: OptimizationJobFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for OptimizationJob.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__OptimizationJobClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    image<T extends ImageDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ImageDefaultArgs<ExtArgs>>): Prisma__ImageClient<$Result.GetResult<Prisma.$ImagePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    product<T extends ProductDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ProductDefaultArgs<ExtArgs>>): Prisma__ProductClient<$Result.GetResult<Prisma.$ProductPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    shop<T extends ShopDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ShopDefaultArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the OptimizationJob model
   */
  interface OptimizationJobFieldRefs {
    readonly id: FieldRef<"OptimizationJob", 'String'>
    readonly shopId: FieldRef<"OptimizationJob", 'String'>
    readonly productId: FieldRef<"OptimizationJob", 'String'>
    readonly imageId: FieldRef<"OptimizationJob", 'String'>
    readonly status: FieldRef<"OptimizationJob", 'JobStatus'>
    readonly targetFormat: FieldRef<"OptimizationJob", 'String'>
    readonly quality: FieldRef<"OptimizationJob", 'Int'>
    readonly startedAt: FieldRef<"OptimizationJob", 'DateTime'>
    readonly completedAt: FieldRef<"OptimizationJob", 'DateTime'>
    readonly originalSizeBytes: FieldRef<"OptimizationJob", 'Int'>
    readonly optimizedSizeBytes: FieldRef<"OptimizationJob", 'Int'>
    readonly savedBytes: FieldRef<"OptimizationJob", 'Int'>
    readonly compressionPercent: FieldRef<"OptimizationJob", 'Float'>
    readonly errorMessage: FieldRef<"OptimizationJob", 'String'>
    readonly retryCount: FieldRef<"OptimizationJob", 'Int'>
    readonly workerId: FieldRef<"OptimizationJob", 'String'>
    readonly leaseToken: FieldRef<"OptimizationJob", 'String'>
    readonly leaseExpiresAt: FieldRef<"OptimizationJob", 'DateTime'>
    readonly heartbeatAt: FieldRef<"OptimizationJob", 'DateTime'>
    readonly nextRunAt: FieldRef<"OptimizationJob", 'DateTime'>
    readonly maxRetries: FieldRef<"OptimizationJob", 'Int'>
    readonly lastErrorAt: FieldRef<"OptimizationJob", 'DateTime'>
    readonly createdAt: FieldRef<"OptimizationJob", 'DateTime'>
    readonly updatedAt: FieldRef<"OptimizationJob", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * OptimizationJob findUnique
   */
  export type OptimizationJobFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    /**
     * Filter, which OptimizationJob to fetch.
     */
    where: OptimizationJobWhereUniqueInput
  }

  /**
   * OptimizationJob findUniqueOrThrow
   */
  export type OptimizationJobFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    /**
     * Filter, which OptimizationJob to fetch.
     */
    where: OptimizationJobWhereUniqueInput
  }

  /**
   * OptimizationJob findFirst
   */
  export type OptimizationJobFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    /**
     * Filter, which OptimizationJob to fetch.
     */
    where?: OptimizationJobWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OptimizationJobs to fetch.
     */
    orderBy?: OptimizationJobOrderByWithRelationInput | OptimizationJobOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for OptimizationJobs.
     */
    cursor?: OptimizationJobWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OptimizationJobs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OptimizationJobs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of OptimizationJobs.
     */
    distinct?: OptimizationJobScalarFieldEnum | OptimizationJobScalarFieldEnum[]
  }

  /**
   * OptimizationJob findFirstOrThrow
   */
  export type OptimizationJobFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    /**
     * Filter, which OptimizationJob to fetch.
     */
    where?: OptimizationJobWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OptimizationJobs to fetch.
     */
    orderBy?: OptimizationJobOrderByWithRelationInput | OptimizationJobOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for OptimizationJobs.
     */
    cursor?: OptimizationJobWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OptimizationJobs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OptimizationJobs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of OptimizationJobs.
     */
    distinct?: OptimizationJobScalarFieldEnum | OptimizationJobScalarFieldEnum[]
  }

  /**
   * OptimizationJob findMany
   */
  export type OptimizationJobFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    /**
     * Filter, which OptimizationJobs to fetch.
     */
    where?: OptimizationJobWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OptimizationJobs to fetch.
     */
    orderBy?: OptimizationJobOrderByWithRelationInput | OptimizationJobOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing OptimizationJobs.
     */
    cursor?: OptimizationJobWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OptimizationJobs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OptimizationJobs.
     */
    skip?: number
    distinct?: OptimizationJobScalarFieldEnum | OptimizationJobScalarFieldEnum[]
  }

  /**
   * OptimizationJob create
   */
  export type OptimizationJobCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    /**
     * The data needed to create a OptimizationJob.
     */
    data: XOR<OptimizationJobCreateInput, OptimizationJobUncheckedCreateInput>
  }

  /**
   * OptimizationJob createMany
   */
  export type OptimizationJobCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many OptimizationJobs.
     */
    data: OptimizationJobCreateManyInput | OptimizationJobCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * OptimizationJob createManyAndReturn
   */
  export type OptimizationJobCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * The data used to create many OptimizationJobs.
     */
    data: OptimizationJobCreateManyInput | OptimizationJobCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * OptimizationJob update
   */
  export type OptimizationJobUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    /**
     * The data needed to update a OptimizationJob.
     */
    data: XOR<OptimizationJobUpdateInput, OptimizationJobUncheckedUpdateInput>
    /**
     * Choose, which OptimizationJob to update.
     */
    where: OptimizationJobWhereUniqueInput
  }

  /**
   * OptimizationJob updateMany
   */
  export type OptimizationJobUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update OptimizationJobs.
     */
    data: XOR<OptimizationJobUpdateManyMutationInput, OptimizationJobUncheckedUpdateManyInput>
    /**
     * Filter which OptimizationJobs to update
     */
    where?: OptimizationJobWhereInput
    /**
     * Limit how many OptimizationJobs to update.
     */
    limit?: number
  }

  /**
   * OptimizationJob updateManyAndReturn
   */
  export type OptimizationJobUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * The data used to update OptimizationJobs.
     */
    data: XOR<OptimizationJobUpdateManyMutationInput, OptimizationJobUncheckedUpdateManyInput>
    /**
     * Filter which OptimizationJobs to update
     */
    where?: OptimizationJobWhereInput
    /**
     * Limit how many OptimizationJobs to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * OptimizationJob upsert
   */
  export type OptimizationJobUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    /**
     * The filter to search for the OptimizationJob to update in case it exists.
     */
    where: OptimizationJobWhereUniqueInput
    /**
     * In case the OptimizationJob found by the `where` argument doesn't exist, create a new OptimizationJob with this data.
     */
    create: XOR<OptimizationJobCreateInput, OptimizationJobUncheckedCreateInput>
    /**
     * In case the OptimizationJob was found with the provided `where` argument, update it with this data.
     */
    update: XOR<OptimizationJobUpdateInput, OptimizationJobUncheckedUpdateInput>
  }

  /**
   * OptimizationJob delete
   */
  export type OptimizationJobDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
    /**
     * Filter which OptimizationJob to delete.
     */
    where: OptimizationJobWhereUniqueInput
  }

  /**
   * OptimizationJob deleteMany
   */
  export type OptimizationJobDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which OptimizationJobs to delete
     */
    where?: OptimizationJobWhereInput
    /**
     * Limit how many OptimizationJobs to delete.
     */
    limit?: number
  }

  /**
   * OptimizationJob without action
   */
  export type OptimizationJobDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationJob
     */
    select?: OptimizationJobSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationJob
     */
    omit?: OptimizationJobOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OptimizationJobInclude<ExtArgs> | null
  }


  /**
   * Model ShopSettings
   */

  export type AggregateShopSettings = {
    _count: ShopSettingsCountAggregateOutputType | null
    _avg: ShopSettingsAvgAggregateOutputType | null
    _sum: ShopSettingsSumAggregateOutputType | null
    _min: ShopSettingsMinAggregateOutputType | null
    _max: ShopSettingsMaxAggregateOutputType | null
  }

  export type ShopSettingsAvgAggregateOutputType = {
    compressionQuality: number | null
    maxWidth: number | null
    maxHeight: number | null
  }

  export type ShopSettingsSumAggregateOutputType = {
    compressionQuality: number | null
    maxWidth: number | null
    maxHeight: number | null
  }

  export type ShopSettingsMinAggregateOutputType = {
    id: string | null
    shopId: string | null
    autoOptimize: boolean | null
    enableWebP: boolean | null
    enableAvif: boolean | null
    compressionQuality: number | null
    enableResize: boolean | null
    maxWidth: number | null
    maxHeight: number | null
    enableAiAltText: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ShopSettingsMaxAggregateOutputType = {
    id: string | null
    shopId: string | null
    autoOptimize: boolean | null
    enableWebP: boolean | null
    enableAvif: boolean | null
    compressionQuality: number | null
    enableResize: boolean | null
    maxWidth: number | null
    maxHeight: number | null
    enableAiAltText: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ShopSettingsCountAggregateOutputType = {
    id: number
    shopId: number
    autoOptimize: number
    enableWebP: number
    enableAvif: number
    compressionQuality: number
    enableResize: number
    maxWidth: number
    maxHeight: number
    enableAiAltText: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ShopSettingsAvgAggregateInputType = {
    compressionQuality?: true
    maxWidth?: true
    maxHeight?: true
  }

  export type ShopSettingsSumAggregateInputType = {
    compressionQuality?: true
    maxWidth?: true
    maxHeight?: true
  }

  export type ShopSettingsMinAggregateInputType = {
    id?: true
    shopId?: true
    autoOptimize?: true
    enableWebP?: true
    enableAvif?: true
    compressionQuality?: true
    enableResize?: true
    maxWidth?: true
    maxHeight?: true
    enableAiAltText?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ShopSettingsMaxAggregateInputType = {
    id?: true
    shopId?: true
    autoOptimize?: true
    enableWebP?: true
    enableAvif?: true
    compressionQuality?: true
    enableResize?: true
    maxWidth?: true
    maxHeight?: true
    enableAiAltText?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ShopSettingsCountAggregateInputType = {
    id?: true
    shopId?: true
    autoOptimize?: true
    enableWebP?: true
    enableAvif?: true
    compressionQuality?: true
    enableResize?: true
    maxWidth?: true
    maxHeight?: true
    enableAiAltText?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ShopSettingsAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ShopSettings to aggregate.
     */
    where?: ShopSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopSettings to fetch.
     */
    orderBy?: ShopSettingsOrderByWithRelationInput | ShopSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ShopSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ShopSettings
    **/
    _count?: true | ShopSettingsCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ShopSettingsAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ShopSettingsSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ShopSettingsMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ShopSettingsMaxAggregateInputType
  }

  export type GetShopSettingsAggregateType<T extends ShopSettingsAggregateArgs> = {
        [P in keyof T & keyof AggregateShopSettings]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateShopSettings[P]>
      : GetScalarType<T[P], AggregateShopSettings[P]>
  }




  export type ShopSettingsGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ShopSettingsWhereInput
    orderBy?: ShopSettingsOrderByWithAggregationInput | ShopSettingsOrderByWithAggregationInput[]
    by: ShopSettingsScalarFieldEnum[] | ShopSettingsScalarFieldEnum
    having?: ShopSettingsScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ShopSettingsCountAggregateInputType | true
    _avg?: ShopSettingsAvgAggregateInputType
    _sum?: ShopSettingsSumAggregateInputType
    _min?: ShopSettingsMinAggregateInputType
    _max?: ShopSettingsMaxAggregateInputType
  }

  export type ShopSettingsGroupByOutputType = {
    id: string
    shopId: string
    autoOptimize: boolean
    enableWebP: boolean
    enableAvif: boolean
    compressionQuality: number
    enableResize: boolean
    maxWidth: number | null
    maxHeight: number | null
    enableAiAltText: boolean
    createdAt: Date
    updatedAt: Date
    _count: ShopSettingsCountAggregateOutputType | null
    _avg: ShopSettingsAvgAggregateOutputType | null
    _sum: ShopSettingsSumAggregateOutputType | null
    _min: ShopSettingsMinAggregateOutputType | null
    _max: ShopSettingsMaxAggregateOutputType | null
  }

  type GetShopSettingsGroupByPayload<T extends ShopSettingsGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ShopSettingsGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ShopSettingsGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ShopSettingsGroupByOutputType[P]>
            : GetScalarType<T[P], ShopSettingsGroupByOutputType[P]>
        }
      >
    >


  export type ShopSettingsSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    autoOptimize?: boolean
    enableWebP?: boolean
    enableAvif?: boolean
    compressionQuality?: boolean
    enableResize?: boolean
    maxWidth?: boolean
    maxHeight?: boolean
    enableAiAltText?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopSettings"]>

  export type ShopSettingsSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    autoOptimize?: boolean
    enableWebP?: boolean
    enableAvif?: boolean
    compressionQuality?: boolean
    enableResize?: boolean
    maxWidth?: boolean
    maxHeight?: boolean
    enableAiAltText?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopSettings"]>

  export type ShopSettingsSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    autoOptimize?: boolean
    enableWebP?: boolean
    enableAvif?: boolean
    compressionQuality?: boolean
    enableResize?: boolean
    maxWidth?: boolean
    maxHeight?: boolean
    enableAiAltText?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopSettings"]>

  export type ShopSettingsSelectScalar = {
    id?: boolean
    shopId?: boolean
    autoOptimize?: boolean
    enableWebP?: boolean
    enableAvif?: boolean
    compressionQuality?: boolean
    enableResize?: boolean
    maxWidth?: boolean
    maxHeight?: boolean
    enableAiAltText?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ShopSettingsOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shopId" | "autoOptimize" | "enableWebP" | "enableAvif" | "compressionQuality" | "enableResize" | "maxWidth" | "maxHeight" | "enableAiAltText" | "createdAt" | "updatedAt", ExtArgs["result"]["shopSettings"]>
  export type ShopSettingsInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type ShopSettingsIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type ShopSettingsIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }

  export type $ShopSettingsPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ShopSettings"
    objects: {
      shop: Prisma.$ShopPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shopId: string
      autoOptimize: boolean
      enableWebP: boolean
      enableAvif: boolean
      compressionQuality: number
      enableResize: boolean
      maxWidth: number | null
      maxHeight: number | null
      enableAiAltText: boolean
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["shopSettings"]>
    composites: {}
  }

  type ShopSettingsGetPayload<S extends boolean | null | undefined | ShopSettingsDefaultArgs> = $Result.GetResult<Prisma.$ShopSettingsPayload, S>

  type ShopSettingsCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ShopSettingsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ShopSettingsCountAggregateInputType | true
    }

  export interface ShopSettingsDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ShopSettings'], meta: { name: 'ShopSettings' } }
    /**
     * Find zero or one ShopSettings that matches the filter.
     * @param {ShopSettingsFindUniqueArgs} args - Arguments to find a ShopSettings
     * @example
     * // Get one ShopSettings
     * const shopSettings = await prisma.shopSettings.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ShopSettingsFindUniqueArgs>(args: SelectSubset<T, ShopSettingsFindUniqueArgs<ExtArgs>>): Prisma__ShopSettingsClient<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ShopSettings that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ShopSettingsFindUniqueOrThrowArgs} args - Arguments to find a ShopSettings
     * @example
     * // Get one ShopSettings
     * const shopSettings = await prisma.shopSettings.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ShopSettingsFindUniqueOrThrowArgs>(args: SelectSubset<T, ShopSettingsFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ShopSettingsClient<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ShopSettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopSettingsFindFirstArgs} args - Arguments to find a ShopSettings
     * @example
     * // Get one ShopSettings
     * const shopSettings = await prisma.shopSettings.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ShopSettingsFindFirstArgs>(args?: SelectSubset<T, ShopSettingsFindFirstArgs<ExtArgs>>): Prisma__ShopSettingsClient<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ShopSettings that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopSettingsFindFirstOrThrowArgs} args - Arguments to find a ShopSettings
     * @example
     * // Get one ShopSettings
     * const shopSettings = await prisma.shopSettings.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ShopSettingsFindFirstOrThrowArgs>(args?: SelectSubset<T, ShopSettingsFindFirstOrThrowArgs<ExtArgs>>): Prisma__ShopSettingsClient<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ShopSettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopSettingsFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ShopSettings
     * const shopSettings = await prisma.shopSettings.findMany()
     * 
     * // Get first 10 ShopSettings
     * const shopSettings = await prisma.shopSettings.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const shopSettingsWithIdOnly = await prisma.shopSettings.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ShopSettingsFindManyArgs>(args?: SelectSubset<T, ShopSettingsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ShopSettings.
     * @param {ShopSettingsCreateArgs} args - Arguments to create a ShopSettings.
     * @example
     * // Create one ShopSettings
     * const ShopSettings = await prisma.shopSettings.create({
     *   data: {
     *     // ... data to create a ShopSettings
     *   }
     * })
     * 
     */
    create<T extends ShopSettingsCreateArgs>(args: SelectSubset<T, ShopSettingsCreateArgs<ExtArgs>>): Prisma__ShopSettingsClient<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ShopSettings.
     * @param {ShopSettingsCreateManyArgs} args - Arguments to create many ShopSettings.
     * @example
     * // Create many ShopSettings
     * const shopSettings = await prisma.shopSettings.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ShopSettingsCreateManyArgs>(args?: SelectSubset<T, ShopSettingsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ShopSettings and returns the data saved in the database.
     * @param {ShopSettingsCreateManyAndReturnArgs} args - Arguments to create many ShopSettings.
     * @example
     * // Create many ShopSettings
     * const shopSettings = await prisma.shopSettings.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ShopSettings and only return the `id`
     * const shopSettingsWithIdOnly = await prisma.shopSettings.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ShopSettingsCreateManyAndReturnArgs>(args?: SelectSubset<T, ShopSettingsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a ShopSettings.
     * @param {ShopSettingsDeleteArgs} args - Arguments to delete one ShopSettings.
     * @example
     * // Delete one ShopSettings
     * const ShopSettings = await prisma.shopSettings.delete({
     *   where: {
     *     // ... filter to delete one ShopSettings
     *   }
     * })
     * 
     */
    delete<T extends ShopSettingsDeleteArgs>(args: SelectSubset<T, ShopSettingsDeleteArgs<ExtArgs>>): Prisma__ShopSettingsClient<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ShopSettings.
     * @param {ShopSettingsUpdateArgs} args - Arguments to update one ShopSettings.
     * @example
     * // Update one ShopSettings
     * const shopSettings = await prisma.shopSettings.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ShopSettingsUpdateArgs>(args: SelectSubset<T, ShopSettingsUpdateArgs<ExtArgs>>): Prisma__ShopSettingsClient<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ShopSettings.
     * @param {ShopSettingsDeleteManyArgs} args - Arguments to filter ShopSettings to delete.
     * @example
     * // Delete a few ShopSettings
     * const { count } = await prisma.shopSettings.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ShopSettingsDeleteManyArgs>(args?: SelectSubset<T, ShopSettingsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ShopSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopSettingsUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ShopSettings
     * const shopSettings = await prisma.shopSettings.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ShopSettingsUpdateManyArgs>(args: SelectSubset<T, ShopSettingsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ShopSettings and returns the data updated in the database.
     * @param {ShopSettingsUpdateManyAndReturnArgs} args - Arguments to update many ShopSettings.
     * @example
     * // Update many ShopSettings
     * const shopSettings = await prisma.shopSettings.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more ShopSettings and only return the `id`
     * const shopSettingsWithIdOnly = await prisma.shopSettings.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ShopSettingsUpdateManyAndReturnArgs>(args: SelectSubset<T, ShopSettingsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one ShopSettings.
     * @param {ShopSettingsUpsertArgs} args - Arguments to update or create a ShopSettings.
     * @example
     * // Update or create a ShopSettings
     * const shopSettings = await prisma.shopSettings.upsert({
     *   create: {
     *     // ... data to create a ShopSettings
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ShopSettings we want to update
     *   }
     * })
     */
    upsert<T extends ShopSettingsUpsertArgs>(args: SelectSubset<T, ShopSettingsUpsertArgs<ExtArgs>>): Prisma__ShopSettingsClient<$Result.GetResult<Prisma.$ShopSettingsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ShopSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopSettingsCountArgs} args - Arguments to filter ShopSettings to count.
     * @example
     * // Count the number of ShopSettings
     * const count = await prisma.shopSettings.count({
     *   where: {
     *     // ... the filter for the ShopSettings we want to count
     *   }
     * })
    **/
    count<T extends ShopSettingsCountArgs>(
      args?: Subset<T, ShopSettingsCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ShopSettingsCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ShopSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopSettingsAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ShopSettingsAggregateArgs>(args: Subset<T, ShopSettingsAggregateArgs>): Prisma.PrismaPromise<GetShopSettingsAggregateType<T>>

    /**
     * Group by ShopSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopSettingsGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ShopSettingsGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ShopSettingsGroupByArgs['orderBy'] }
        : { orderBy?: ShopSettingsGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ShopSettingsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetShopSettingsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ShopSettings model
   */
  readonly fields: ShopSettingsFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ShopSettings.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ShopSettingsClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    shop<T extends ShopDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ShopDefaultArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ShopSettings model
   */
  interface ShopSettingsFieldRefs {
    readonly id: FieldRef<"ShopSettings", 'String'>
    readonly shopId: FieldRef<"ShopSettings", 'String'>
    readonly autoOptimize: FieldRef<"ShopSettings", 'Boolean'>
    readonly enableWebP: FieldRef<"ShopSettings", 'Boolean'>
    readonly enableAvif: FieldRef<"ShopSettings", 'Boolean'>
    readonly compressionQuality: FieldRef<"ShopSettings", 'Int'>
    readonly enableResize: FieldRef<"ShopSettings", 'Boolean'>
    readonly maxWidth: FieldRef<"ShopSettings", 'Int'>
    readonly maxHeight: FieldRef<"ShopSettings", 'Int'>
    readonly enableAiAltText: FieldRef<"ShopSettings", 'Boolean'>
    readonly createdAt: FieldRef<"ShopSettings", 'DateTime'>
    readonly updatedAt: FieldRef<"ShopSettings", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ShopSettings findUnique
   */
  export type ShopSettingsFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsInclude<ExtArgs> | null
    /**
     * Filter, which ShopSettings to fetch.
     */
    where: ShopSettingsWhereUniqueInput
  }

  /**
   * ShopSettings findUniqueOrThrow
   */
  export type ShopSettingsFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsInclude<ExtArgs> | null
    /**
     * Filter, which ShopSettings to fetch.
     */
    where: ShopSettingsWhereUniqueInput
  }

  /**
   * ShopSettings findFirst
   */
  export type ShopSettingsFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsInclude<ExtArgs> | null
    /**
     * Filter, which ShopSettings to fetch.
     */
    where?: ShopSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopSettings to fetch.
     */
    orderBy?: ShopSettingsOrderByWithRelationInput | ShopSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ShopSettings.
     */
    cursor?: ShopSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ShopSettings.
     */
    distinct?: ShopSettingsScalarFieldEnum | ShopSettingsScalarFieldEnum[]
  }

  /**
   * ShopSettings findFirstOrThrow
   */
  export type ShopSettingsFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsInclude<ExtArgs> | null
    /**
     * Filter, which ShopSettings to fetch.
     */
    where?: ShopSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopSettings to fetch.
     */
    orderBy?: ShopSettingsOrderByWithRelationInput | ShopSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ShopSettings.
     */
    cursor?: ShopSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ShopSettings.
     */
    distinct?: ShopSettingsScalarFieldEnum | ShopSettingsScalarFieldEnum[]
  }

  /**
   * ShopSettings findMany
   */
  export type ShopSettingsFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsInclude<ExtArgs> | null
    /**
     * Filter, which ShopSettings to fetch.
     */
    where?: ShopSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopSettings to fetch.
     */
    orderBy?: ShopSettingsOrderByWithRelationInput | ShopSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ShopSettings.
     */
    cursor?: ShopSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopSettings.
     */
    skip?: number
    distinct?: ShopSettingsScalarFieldEnum | ShopSettingsScalarFieldEnum[]
  }

  /**
   * ShopSettings create
   */
  export type ShopSettingsCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsInclude<ExtArgs> | null
    /**
     * The data needed to create a ShopSettings.
     */
    data: XOR<ShopSettingsCreateInput, ShopSettingsUncheckedCreateInput>
  }

  /**
   * ShopSettings createMany
   */
  export type ShopSettingsCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ShopSettings.
     */
    data: ShopSettingsCreateManyInput | ShopSettingsCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ShopSettings createManyAndReturn
   */
  export type ShopSettingsCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * The data used to create many ShopSettings.
     */
    data: ShopSettingsCreateManyInput | ShopSettingsCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * ShopSettings update
   */
  export type ShopSettingsUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsInclude<ExtArgs> | null
    /**
     * The data needed to update a ShopSettings.
     */
    data: XOR<ShopSettingsUpdateInput, ShopSettingsUncheckedUpdateInput>
    /**
     * Choose, which ShopSettings to update.
     */
    where: ShopSettingsWhereUniqueInput
  }

  /**
   * ShopSettings updateMany
   */
  export type ShopSettingsUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ShopSettings.
     */
    data: XOR<ShopSettingsUpdateManyMutationInput, ShopSettingsUncheckedUpdateManyInput>
    /**
     * Filter which ShopSettings to update
     */
    where?: ShopSettingsWhereInput
    /**
     * Limit how many ShopSettings to update.
     */
    limit?: number
  }

  /**
   * ShopSettings updateManyAndReturn
   */
  export type ShopSettingsUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * The data used to update ShopSettings.
     */
    data: XOR<ShopSettingsUpdateManyMutationInput, ShopSettingsUncheckedUpdateManyInput>
    /**
     * Filter which ShopSettings to update
     */
    where?: ShopSettingsWhereInput
    /**
     * Limit how many ShopSettings to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * ShopSettings upsert
   */
  export type ShopSettingsUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsInclude<ExtArgs> | null
    /**
     * The filter to search for the ShopSettings to update in case it exists.
     */
    where: ShopSettingsWhereUniqueInput
    /**
     * In case the ShopSettings found by the `where` argument doesn't exist, create a new ShopSettings with this data.
     */
    create: XOR<ShopSettingsCreateInput, ShopSettingsUncheckedCreateInput>
    /**
     * In case the ShopSettings was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ShopSettingsUpdateInput, ShopSettingsUncheckedUpdateInput>
  }

  /**
   * ShopSettings delete
   */
  export type ShopSettingsDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsInclude<ExtArgs> | null
    /**
     * Filter which ShopSettings to delete.
     */
    where: ShopSettingsWhereUniqueInput
  }

  /**
   * ShopSettings deleteMany
   */
  export type ShopSettingsDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ShopSettings to delete
     */
    where?: ShopSettingsWhereInput
    /**
     * Limit how many ShopSettings to delete.
     */
    limit?: number
  }

  /**
   * ShopSettings without action
   */
  export type ShopSettingsDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopSettings
     */
    select?: ShopSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopSettings
     */
    omit?: ShopSettingsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopSettingsInclude<ExtArgs> | null
  }


  /**
   * Model ImageOptimization
   */

  export type AggregateImageOptimization = {
    _count: ImageOptimizationCountAggregateOutputType | null
    _avg: ImageOptimizationAvgAggregateOutputType | null
    _sum: ImageOptimizationSumAggregateOutputType | null
    _min: ImageOptimizationMinAggregateOutputType | null
    _max: ImageOptimizationMaxAggregateOutputType | null
  }

  export type ImageOptimizationAvgAggregateOutputType = {
    originalSize: number | null
    optimizedSize: number | null
    savedBytes: number | null
    savedPercentage: number | null
    originalWidth: number | null
    originalHeight: number | null
    optimizedWidth: number | null
    optimizedHeight: number | null
  }

  export type ImageOptimizationSumAggregateOutputType = {
    originalSize: number | null
    optimizedSize: number | null
    savedBytes: number | null
    savedPercentage: number | null
    originalWidth: number | null
    originalHeight: number | null
    optimizedWidth: number | null
    optimizedHeight: number | null
  }

  export type ImageOptimizationMinAggregateOutputType = {
    id: string | null
    shop: string | null
    fileId: string | null
    originalFileName: string | null
    optimizedFileName: string | null
    originalUrl: string | null
    optimizedUrl: string | null
    originalSize: number | null
    optimizedSize: number | null
    savedBytes: number | null
    savedPercentage: number | null
    originalFormat: string | null
    optimizedFormat: string | null
    originalWidth: number | null
    originalHeight: number | null
    optimizedWidth: number | null
    optimizedHeight: number | null
    status: $Enums.OptimizationRecordStatus | null
    errorMessage: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ImageOptimizationMaxAggregateOutputType = {
    id: string | null
    shop: string | null
    fileId: string | null
    originalFileName: string | null
    optimizedFileName: string | null
    originalUrl: string | null
    optimizedUrl: string | null
    originalSize: number | null
    optimizedSize: number | null
    savedBytes: number | null
    savedPercentage: number | null
    originalFormat: string | null
    optimizedFormat: string | null
    originalWidth: number | null
    originalHeight: number | null
    optimizedWidth: number | null
    optimizedHeight: number | null
    status: $Enums.OptimizationRecordStatus | null
    errorMessage: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ImageOptimizationCountAggregateOutputType = {
    id: number
    shop: number
    fileId: number
    originalFileName: number
    optimizedFileName: number
    originalUrl: number
    optimizedUrl: number
    originalSize: number
    optimizedSize: number
    savedBytes: number
    savedPercentage: number
    originalFormat: number
    optimizedFormat: number
    originalWidth: number
    originalHeight: number
    optimizedWidth: number
    optimizedHeight: number
    status: number
    errorMessage: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ImageOptimizationAvgAggregateInputType = {
    originalSize?: true
    optimizedSize?: true
    savedBytes?: true
    savedPercentage?: true
    originalWidth?: true
    originalHeight?: true
    optimizedWidth?: true
    optimizedHeight?: true
  }

  export type ImageOptimizationSumAggregateInputType = {
    originalSize?: true
    optimizedSize?: true
    savedBytes?: true
    savedPercentage?: true
    originalWidth?: true
    originalHeight?: true
    optimizedWidth?: true
    optimizedHeight?: true
  }

  export type ImageOptimizationMinAggregateInputType = {
    id?: true
    shop?: true
    fileId?: true
    originalFileName?: true
    optimizedFileName?: true
    originalUrl?: true
    optimizedUrl?: true
    originalSize?: true
    optimizedSize?: true
    savedBytes?: true
    savedPercentage?: true
    originalFormat?: true
    optimizedFormat?: true
    originalWidth?: true
    originalHeight?: true
    optimizedWidth?: true
    optimizedHeight?: true
    status?: true
    errorMessage?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ImageOptimizationMaxAggregateInputType = {
    id?: true
    shop?: true
    fileId?: true
    originalFileName?: true
    optimizedFileName?: true
    originalUrl?: true
    optimizedUrl?: true
    originalSize?: true
    optimizedSize?: true
    savedBytes?: true
    savedPercentage?: true
    originalFormat?: true
    optimizedFormat?: true
    originalWidth?: true
    originalHeight?: true
    optimizedWidth?: true
    optimizedHeight?: true
    status?: true
    errorMessage?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ImageOptimizationCountAggregateInputType = {
    id?: true
    shop?: true
    fileId?: true
    originalFileName?: true
    optimizedFileName?: true
    originalUrl?: true
    optimizedUrl?: true
    originalSize?: true
    optimizedSize?: true
    savedBytes?: true
    savedPercentage?: true
    originalFormat?: true
    optimizedFormat?: true
    originalWidth?: true
    originalHeight?: true
    optimizedWidth?: true
    optimizedHeight?: true
    status?: true
    errorMessage?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ImageOptimizationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ImageOptimization to aggregate.
     */
    where?: ImageOptimizationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageOptimizations to fetch.
     */
    orderBy?: ImageOptimizationOrderByWithRelationInput | ImageOptimizationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ImageOptimizationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageOptimizations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageOptimizations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ImageOptimizations
    **/
    _count?: true | ImageOptimizationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ImageOptimizationAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ImageOptimizationSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ImageOptimizationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ImageOptimizationMaxAggregateInputType
  }

  export type GetImageOptimizationAggregateType<T extends ImageOptimizationAggregateArgs> = {
        [P in keyof T & keyof AggregateImageOptimization]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateImageOptimization[P]>
      : GetScalarType<T[P], AggregateImageOptimization[P]>
  }




  export type ImageOptimizationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageOptimizationWhereInput
    orderBy?: ImageOptimizationOrderByWithAggregationInput | ImageOptimizationOrderByWithAggregationInput[]
    by: ImageOptimizationScalarFieldEnum[] | ImageOptimizationScalarFieldEnum
    having?: ImageOptimizationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ImageOptimizationCountAggregateInputType | true
    _avg?: ImageOptimizationAvgAggregateInputType
    _sum?: ImageOptimizationSumAggregateInputType
    _min?: ImageOptimizationMinAggregateInputType
    _max?: ImageOptimizationMaxAggregateInputType
  }

  export type ImageOptimizationGroupByOutputType = {
    id: string
    shop: string
    fileId: string
    originalFileName: string | null
    optimizedFileName: string | null
    originalUrl: string
    optimizedUrl: string | null
    originalSize: number
    optimizedSize: number
    savedBytes: number
    savedPercentage: number
    originalFormat: string | null
    optimizedFormat: string | null
    originalWidth: number | null
    originalHeight: number | null
    optimizedWidth: number | null
    optimizedHeight: number | null
    status: $Enums.OptimizationRecordStatus
    errorMessage: string | null
    createdAt: Date
    updatedAt: Date
    _count: ImageOptimizationCountAggregateOutputType | null
    _avg: ImageOptimizationAvgAggregateOutputType | null
    _sum: ImageOptimizationSumAggregateOutputType | null
    _min: ImageOptimizationMinAggregateOutputType | null
    _max: ImageOptimizationMaxAggregateOutputType | null
  }

  type GetImageOptimizationGroupByPayload<T extends ImageOptimizationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ImageOptimizationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ImageOptimizationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ImageOptimizationGroupByOutputType[P]>
            : GetScalarType<T[P], ImageOptimizationGroupByOutputType[P]>
        }
      >
    >


  export type ImageOptimizationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    fileId?: boolean
    originalFileName?: boolean
    optimizedFileName?: boolean
    originalUrl?: boolean
    optimizedUrl?: boolean
    originalSize?: boolean
    optimizedSize?: boolean
    savedBytes?: boolean
    savedPercentage?: boolean
    originalFormat?: boolean
    optimizedFormat?: boolean
    originalWidth?: boolean
    originalHeight?: boolean
    optimizedWidth?: boolean
    optimizedHeight?: boolean
    status?: boolean
    errorMessage?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["imageOptimization"]>

  export type ImageOptimizationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    fileId?: boolean
    originalFileName?: boolean
    optimizedFileName?: boolean
    originalUrl?: boolean
    optimizedUrl?: boolean
    originalSize?: boolean
    optimizedSize?: boolean
    savedBytes?: boolean
    savedPercentage?: boolean
    originalFormat?: boolean
    optimizedFormat?: boolean
    originalWidth?: boolean
    originalHeight?: boolean
    optimizedWidth?: boolean
    optimizedHeight?: boolean
    status?: boolean
    errorMessage?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["imageOptimization"]>

  export type ImageOptimizationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    fileId?: boolean
    originalFileName?: boolean
    optimizedFileName?: boolean
    originalUrl?: boolean
    optimizedUrl?: boolean
    originalSize?: boolean
    optimizedSize?: boolean
    savedBytes?: boolean
    savedPercentage?: boolean
    originalFormat?: boolean
    optimizedFormat?: boolean
    originalWidth?: boolean
    originalHeight?: boolean
    optimizedWidth?: boolean
    optimizedHeight?: boolean
    status?: boolean
    errorMessage?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["imageOptimization"]>

  export type ImageOptimizationSelectScalar = {
    id?: boolean
    shop?: boolean
    fileId?: boolean
    originalFileName?: boolean
    optimizedFileName?: boolean
    originalUrl?: boolean
    optimizedUrl?: boolean
    originalSize?: boolean
    optimizedSize?: boolean
    savedBytes?: boolean
    savedPercentage?: boolean
    originalFormat?: boolean
    optimizedFormat?: boolean
    originalWidth?: boolean
    originalHeight?: boolean
    optimizedWidth?: boolean
    optimizedHeight?: boolean
    status?: boolean
    errorMessage?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ImageOptimizationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shop" | "fileId" | "originalFileName" | "optimizedFileName" | "originalUrl" | "optimizedUrl" | "originalSize" | "optimizedSize" | "savedBytes" | "savedPercentage" | "originalFormat" | "optimizedFormat" | "originalWidth" | "originalHeight" | "optimizedWidth" | "optimizedHeight" | "status" | "errorMessage" | "createdAt" | "updatedAt", ExtArgs["result"]["imageOptimization"]>

  export type $ImageOptimizationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ImageOptimization"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shop: string
      fileId: string
      originalFileName: string | null
      optimizedFileName: string | null
      originalUrl: string
      optimizedUrl: string | null
      originalSize: number
      optimizedSize: number
      savedBytes: number
      savedPercentage: number
      originalFormat: string | null
      optimizedFormat: string | null
      originalWidth: number | null
      originalHeight: number | null
      optimizedWidth: number | null
      optimizedHeight: number | null
      status: $Enums.OptimizationRecordStatus
      errorMessage: string | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["imageOptimization"]>
    composites: {}
  }

  type ImageOptimizationGetPayload<S extends boolean | null | undefined | ImageOptimizationDefaultArgs> = $Result.GetResult<Prisma.$ImageOptimizationPayload, S>

  type ImageOptimizationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ImageOptimizationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ImageOptimizationCountAggregateInputType | true
    }

  export interface ImageOptimizationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ImageOptimization'], meta: { name: 'ImageOptimization' } }
    /**
     * Find zero or one ImageOptimization that matches the filter.
     * @param {ImageOptimizationFindUniqueArgs} args - Arguments to find a ImageOptimization
     * @example
     * // Get one ImageOptimization
     * const imageOptimization = await prisma.imageOptimization.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ImageOptimizationFindUniqueArgs>(args: SelectSubset<T, ImageOptimizationFindUniqueArgs<ExtArgs>>): Prisma__ImageOptimizationClient<$Result.GetResult<Prisma.$ImageOptimizationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ImageOptimization that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ImageOptimizationFindUniqueOrThrowArgs} args - Arguments to find a ImageOptimization
     * @example
     * // Get one ImageOptimization
     * const imageOptimization = await prisma.imageOptimization.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ImageOptimizationFindUniqueOrThrowArgs>(args: SelectSubset<T, ImageOptimizationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ImageOptimizationClient<$Result.GetResult<Prisma.$ImageOptimizationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ImageOptimization that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageOptimizationFindFirstArgs} args - Arguments to find a ImageOptimization
     * @example
     * // Get one ImageOptimization
     * const imageOptimization = await prisma.imageOptimization.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ImageOptimizationFindFirstArgs>(args?: SelectSubset<T, ImageOptimizationFindFirstArgs<ExtArgs>>): Prisma__ImageOptimizationClient<$Result.GetResult<Prisma.$ImageOptimizationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ImageOptimization that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageOptimizationFindFirstOrThrowArgs} args - Arguments to find a ImageOptimization
     * @example
     * // Get one ImageOptimization
     * const imageOptimization = await prisma.imageOptimization.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ImageOptimizationFindFirstOrThrowArgs>(args?: SelectSubset<T, ImageOptimizationFindFirstOrThrowArgs<ExtArgs>>): Prisma__ImageOptimizationClient<$Result.GetResult<Prisma.$ImageOptimizationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ImageOptimizations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageOptimizationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ImageOptimizations
     * const imageOptimizations = await prisma.imageOptimization.findMany()
     * 
     * // Get first 10 ImageOptimizations
     * const imageOptimizations = await prisma.imageOptimization.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const imageOptimizationWithIdOnly = await prisma.imageOptimization.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ImageOptimizationFindManyArgs>(args?: SelectSubset<T, ImageOptimizationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageOptimizationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ImageOptimization.
     * @param {ImageOptimizationCreateArgs} args - Arguments to create a ImageOptimization.
     * @example
     * // Create one ImageOptimization
     * const ImageOptimization = await prisma.imageOptimization.create({
     *   data: {
     *     // ... data to create a ImageOptimization
     *   }
     * })
     * 
     */
    create<T extends ImageOptimizationCreateArgs>(args: SelectSubset<T, ImageOptimizationCreateArgs<ExtArgs>>): Prisma__ImageOptimizationClient<$Result.GetResult<Prisma.$ImageOptimizationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ImageOptimizations.
     * @param {ImageOptimizationCreateManyArgs} args - Arguments to create many ImageOptimizations.
     * @example
     * // Create many ImageOptimizations
     * const imageOptimization = await prisma.imageOptimization.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ImageOptimizationCreateManyArgs>(args?: SelectSubset<T, ImageOptimizationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ImageOptimizations and returns the data saved in the database.
     * @param {ImageOptimizationCreateManyAndReturnArgs} args - Arguments to create many ImageOptimizations.
     * @example
     * // Create many ImageOptimizations
     * const imageOptimization = await prisma.imageOptimization.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ImageOptimizations and only return the `id`
     * const imageOptimizationWithIdOnly = await prisma.imageOptimization.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ImageOptimizationCreateManyAndReturnArgs>(args?: SelectSubset<T, ImageOptimizationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageOptimizationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a ImageOptimization.
     * @param {ImageOptimizationDeleteArgs} args - Arguments to delete one ImageOptimization.
     * @example
     * // Delete one ImageOptimization
     * const ImageOptimization = await prisma.imageOptimization.delete({
     *   where: {
     *     // ... filter to delete one ImageOptimization
     *   }
     * })
     * 
     */
    delete<T extends ImageOptimizationDeleteArgs>(args: SelectSubset<T, ImageOptimizationDeleteArgs<ExtArgs>>): Prisma__ImageOptimizationClient<$Result.GetResult<Prisma.$ImageOptimizationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ImageOptimization.
     * @param {ImageOptimizationUpdateArgs} args - Arguments to update one ImageOptimization.
     * @example
     * // Update one ImageOptimization
     * const imageOptimization = await prisma.imageOptimization.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ImageOptimizationUpdateArgs>(args: SelectSubset<T, ImageOptimizationUpdateArgs<ExtArgs>>): Prisma__ImageOptimizationClient<$Result.GetResult<Prisma.$ImageOptimizationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ImageOptimizations.
     * @param {ImageOptimizationDeleteManyArgs} args - Arguments to filter ImageOptimizations to delete.
     * @example
     * // Delete a few ImageOptimizations
     * const { count } = await prisma.imageOptimization.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ImageOptimizationDeleteManyArgs>(args?: SelectSubset<T, ImageOptimizationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ImageOptimizations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageOptimizationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ImageOptimizations
     * const imageOptimization = await prisma.imageOptimization.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ImageOptimizationUpdateManyArgs>(args: SelectSubset<T, ImageOptimizationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ImageOptimizations and returns the data updated in the database.
     * @param {ImageOptimizationUpdateManyAndReturnArgs} args - Arguments to update many ImageOptimizations.
     * @example
     * // Update many ImageOptimizations
     * const imageOptimization = await prisma.imageOptimization.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more ImageOptimizations and only return the `id`
     * const imageOptimizationWithIdOnly = await prisma.imageOptimization.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ImageOptimizationUpdateManyAndReturnArgs>(args: SelectSubset<T, ImageOptimizationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageOptimizationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one ImageOptimization.
     * @param {ImageOptimizationUpsertArgs} args - Arguments to update or create a ImageOptimization.
     * @example
     * // Update or create a ImageOptimization
     * const imageOptimization = await prisma.imageOptimization.upsert({
     *   create: {
     *     // ... data to create a ImageOptimization
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ImageOptimization we want to update
     *   }
     * })
     */
    upsert<T extends ImageOptimizationUpsertArgs>(args: SelectSubset<T, ImageOptimizationUpsertArgs<ExtArgs>>): Prisma__ImageOptimizationClient<$Result.GetResult<Prisma.$ImageOptimizationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ImageOptimizations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageOptimizationCountArgs} args - Arguments to filter ImageOptimizations to count.
     * @example
     * // Count the number of ImageOptimizations
     * const count = await prisma.imageOptimization.count({
     *   where: {
     *     // ... the filter for the ImageOptimizations we want to count
     *   }
     * })
    **/
    count<T extends ImageOptimizationCountArgs>(
      args?: Subset<T, ImageOptimizationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ImageOptimizationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ImageOptimization.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageOptimizationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ImageOptimizationAggregateArgs>(args: Subset<T, ImageOptimizationAggregateArgs>): Prisma.PrismaPromise<GetImageOptimizationAggregateType<T>>

    /**
     * Group by ImageOptimization.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageOptimizationGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ImageOptimizationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ImageOptimizationGroupByArgs['orderBy'] }
        : { orderBy?: ImageOptimizationGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ImageOptimizationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetImageOptimizationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ImageOptimization model
   */
  readonly fields: ImageOptimizationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ImageOptimization.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ImageOptimizationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ImageOptimization model
   */
  interface ImageOptimizationFieldRefs {
    readonly id: FieldRef<"ImageOptimization", 'String'>
    readonly shop: FieldRef<"ImageOptimization", 'String'>
    readonly fileId: FieldRef<"ImageOptimization", 'String'>
    readonly originalFileName: FieldRef<"ImageOptimization", 'String'>
    readonly optimizedFileName: FieldRef<"ImageOptimization", 'String'>
    readonly originalUrl: FieldRef<"ImageOptimization", 'String'>
    readonly optimizedUrl: FieldRef<"ImageOptimization", 'String'>
    readonly originalSize: FieldRef<"ImageOptimization", 'Int'>
    readonly optimizedSize: FieldRef<"ImageOptimization", 'Int'>
    readonly savedBytes: FieldRef<"ImageOptimization", 'Int'>
    readonly savedPercentage: FieldRef<"ImageOptimization", 'Float'>
    readonly originalFormat: FieldRef<"ImageOptimization", 'String'>
    readonly optimizedFormat: FieldRef<"ImageOptimization", 'String'>
    readonly originalWidth: FieldRef<"ImageOptimization", 'Int'>
    readonly originalHeight: FieldRef<"ImageOptimization", 'Int'>
    readonly optimizedWidth: FieldRef<"ImageOptimization", 'Int'>
    readonly optimizedHeight: FieldRef<"ImageOptimization", 'Int'>
    readonly status: FieldRef<"ImageOptimization", 'OptimizationRecordStatus'>
    readonly errorMessage: FieldRef<"ImageOptimization", 'String'>
    readonly createdAt: FieldRef<"ImageOptimization", 'DateTime'>
    readonly updatedAt: FieldRef<"ImageOptimization", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ImageOptimization findUnique
   */
  export type ImageOptimizationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
    /**
     * Filter, which ImageOptimization to fetch.
     */
    where: ImageOptimizationWhereUniqueInput
  }

  /**
   * ImageOptimization findUniqueOrThrow
   */
  export type ImageOptimizationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
    /**
     * Filter, which ImageOptimization to fetch.
     */
    where: ImageOptimizationWhereUniqueInput
  }

  /**
   * ImageOptimization findFirst
   */
  export type ImageOptimizationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
    /**
     * Filter, which ImageOptimization to fetch.
     */
    where?: ImageOptimizationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageOptimizations to fetch.
     */
    orderBy?: ImageOptimizationOrderByWithRelationInput | ImageOptimizationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ImageOptimizations.
     */
    cursor?: ImageOptimizationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageOptimizations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageOptimizations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ImageOptimizations.
     */
    distinct?: ImageOptimizationScalarFieldEnum | ImageOptimizationScalarFieldEnum[]
  }

  /**
   * ImageOptimization findFirstOrThrow
   */
  export type ImageOptimizationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
    /**
     * Filter, which ImageOptimization to fetch.
     */
    where?: ImageOptimizationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageOptimizations to fetch.
     */
    orderBy?: ImageOptimizationOrderByWithRelationInput | ImageOptimizationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ImageOptimizations.
     */
    cursor?: ImageOptimizationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageOptimizations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageOptimizations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ImageOptimizations.
     */
    distinct?: ImageOptimizationScalarFieldEnum | ImageOptimizationScalarFieldEnum[]
  }

  /**
   * ImageOptimization findMany
   */
  export type ImageOptimizationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
    /**
     * Filter, which ImageOptimizations to fetch.
     */
    where?: ImageOptimizationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageOptimizations to fetch.
     */
    orderBy?: ImageOptimizationOrderByWithRelationInput | ImageOptimizationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ImageOptimizations.
     */
    cursor?: ImageOptimizationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageOptimizations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageOptimizations.
     */
    skip?: number
    distinct?: ImageOptimizationScalarFieldEnum | ImageOptimizationScalarFieldEnum[]
  }

  /**
   * ImageOptimization create
   */
  export type ImageOptimizationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
    /**
     * The data needed to create a ImageOptimization.
     */
    data: XOR<ImageOptimizationCreateInput, ImageOptimizationUncheckedCreateInput>
  }

  /**
   * ImageOptimization createMany
   */
  export type ImageOptimizationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ImageOptimizations.
     */
    data: ImageOptimizationCreateManyInput | ImageOptimizationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ImageOptimization createManyAndReturn
   */
  export type ImageOptimizationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
    /**
     * The data used to create many ImageOptimizations.
     */
    data: ImageOptimizationCreateManyInput | ImageOptimizationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ImageOptimization update
   */
  export type ImageOptimizationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
    /**
     * The data needed to update a ImageOptimization.
     */
    data: XOR<ImageOptimizationUpdateInput, ImageOptimizationUncheckedUpdateInput>
    /**
     * Choose, which ImageOptimization to update.
     */
    where: ImageOptimizationWhereUniqueInput
  }

  /**
   * ImageOptimization updateMany
   */
  export type ImageOptimizationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ImageOptimizations.
     */
    data: XOR<ImageOptimizationUpdateManyMutationInput, ImageOptimizationUncheckedUpdateManyInput>
    /**
     * Filter which ImageOptimizations to update
     */
    where?: ImageOptimizationWhereInput
    /**
     * Limit how many ImageOptimizations to update.
     */
    limit?: number
  }

  /**
   * ImageOptimization updateManyAndReturn
   */
  export type ImageOptimizationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
    /**
     * The data used to update ImageOptimizations.
     */
    data: XOR<ImageOptimizationUpdateManyMutationInput, ImageOptimizationUncheckedUpdateManyInput>
    /**
     * Filter which ImageOptimizations to update
     */
    where?: ImageOptimizationWhereInput
    /**
     * Limit how many ImageOptimizations to update.
     */
    limit?: number
  }

  /**
   * ImageOptimization upsert
   */
  export type ImageOptimizationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
    /**
     * The filter to search for the ImageOptimization to update in case it exists.
     */
    where: ImageOptimizationWhereUniqueInput
    /**
     * In case the ImageOptimization found by the `where` argument doesn't exist, create a new ImageOptimization with this data.
     */
    create: XOR<ImageOptimizationCreateInput, ImageOptimizationUncheckedCreateInput>
    /**
     * In case the ImageOptimization was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ImageOptimizationUpdateInput, ImageOptimizationUncheckedUpdateInput>
  }

  /**
   * ImageOptimization delete
   */
  export type ImageOptimizationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
    /**
     * Filter which ImageOptimization to delete.
     */
    where: ImageOptimizationWhereUniqueInput
  }

  /**
   * ImageOptimization deleteMany
   */
  export type ImageOptimizationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ImageOptimizations to delete
     */
    where?: ImageOptimizationWhereInput
    /**
     * Limit how many ImageOptimizations to delete.
     */
    limit?: number
  }

  /**
   * ImageOptimization without action
   */
  export type ImageOptimizationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageOptimization
     */
    select?: ImageOptimizationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageOptimization
     */
    omit?: ImageOptimizationOmit<ExtArgs> | null
  }


  /**
   * Model OptimizationSettings
   */

  export type AggregateOptimizationSettings = {
    _count: OptimizationSettingsCountAggregateOutputType | null
    _avg: OptimizationSettingsAvgAggregateOutputType | null
    _sum: OptimizationSettingsSumAggregateOutputType | null
    _min: OptimizationSettingsMinAggregateOutputType | null
    _max: OptimizationSettingsMaxAggregateOutputType | null
  }

  export type OptimizationSettingsAvgAggregateOutputType = {
    compressionQuality: number | null
  }

  export type OptimizationSettingsSumAggregateOutputType = {
    compressionQuality: number | null
  }

  export type OptimizationSettingsMinAggregateOutputType = {
    id: string | null
    shop: string | null
    outputFormat: string | null
    compressionQuality: number | null
    preserveDimensions: boolean | null
    skipLargerFiles: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type OptimizationSettingsMaxAggregateOutputType = {
    id: string | null
    shop: string | null
    outputFormat: string | null
    compressionQuality: number | null
    preserveDimensions: boolean | null
    skipLargerFiles: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type OptimizationSettingsCountAggregateOutputType = {
    id: number
    shop: number
    outputFormat: number
    compressionQuality: number
    preserveDimensions: number
    skipLargerFiles: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type OptimizationSettingsAvgAggregateInputType = {
    compressionQuality?: true
  }

  export type OptimizationSettingsSumAggregateInputType = {
    compressionQuality?: true
  }

  export type OptimizationSettingsMinAggregateInputType = {
    id?: true
    shop?: true
    outputFormat?: true
    compressionQuality?: true
    preserveDimensions?: true
    skipLargerFiles?: true
    createdAt?: true
    updatedAt?: true
  }

  export type OptimizationSettingsMaxAggregateInputType = {
    id?: true
    shop?: true
    outputFormat?: true
    compressionQuality?: true
    preserveDimensions?: true
    skipLargerFiles?: true
    createdAt?: true
    updatedAt?: true
  }

  export type OptimizationSettingsCountAggregateInputType = {
    id?: true
    shop?: true
    outputFormat?: true
    compressionQuality?: true
    preserveDimensions?: true
    skipLargerFiles?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type OptimizationSettingsAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which OptimizationSettings to aggregate.
     */
    where?: OptimizationSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OptimizationSettings to fetch.
     */
    orderBy?: OptimizationSettingsOrderByWithRelationInput | OptimizationSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: OptimizationSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OptimizationSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OptimizationSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned OptimizationSettings
    **/
    _count?: true | OptimizationSettingsCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: OptimizationSettingsAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: OptimizationSettingsSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: OptimizationSettingsMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: OptimizationSettingsMaxAggregateInputType
  }

  export type GetOptimizationSettingsAggregateType<T extends OptimizationSettingsAggregateArgs> = {
        [P in keyof T & keyof AggregateOptimizationSettings]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateOptimizationSettings[P]>
      : GetScalarType<T[P], AggregateOptimizationSettings[P]>
  }




  export type OptimizationSettingsGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: OptimizationSettingsWhereInput
    orderBy?: OptimizationSettingsOrderByWithAggregationInput | OptimizationSettingsOrderByWithAggregationInput[]
    by: OptimizationSettingsScalarFieldEnum[] | OptimizationSettingsScalarFieldEnum
    having?: OptimizationSettingsScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: OptimizationSettingsCountAggregateInputType | true
    _avg?: OptimizationSettingsAvgAggregateInputType
    _sum?: OptimizationSettingsSumAggregateInputType
    _min?: OptimizationSettingsMinAggregateInputType
    _max?: OptimizationSettingsMaxAggregateInputType
  }

  export type OptimizationSettingsGroupByOutputType = {
    id: string
    shop: string
    outputFormat: string
    compressionQuality: number
    preserveDimensions: boolean
    skipLargerFiles: boolean
    createdAt: Date
    updatedAt: Date
    _count: OptimizationSettingsCountAggregateOutputType | null
    _avg: OptimizationSettingsAvgAggregateOutputType | null
    _sum: OptimizationSettingsSumAggregateOutputType | null
    _min: OptimizationSettingsMinAggregateOutputType | null
    _max: OptimizationSettingsMaxAggregateOutputType | null
  }

  type GetOptimizationSettingsGroupByPayload<T extends OptimizationSettingsGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<OptimizationSettingsGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof OptimizationSettingsGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], OptimizationSettingsGroupByOutputType[P]>
            : GetScalarType<T[P], OptimizationSettingsGroupByOutputType[P]>
        }
      >
    >


  export type OptimizationSettingsSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    outputFormat?: boolean
    compressionQuality?: boolean
    preserveDimensions?: boolean
    skipLargerFiles?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["optimizationSettings"]>

  export type OptimizationSettingsSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    outputFormat?: boolean
    compressionQuality?: boolean
    preserveDimensions?: boolean
    skipLargerFiles?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["optimizationSettings"]>

  export type OptimizationSettingsSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    outputFormat?: boolean
    compressionQuality?: boolean
    preserveDimensions?: boolean
    skipLargerFiles?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["optimizationSettings"]>

  export type OptimizationSettingsSelectScalar = {
    id?: boolean
    shop?: boolean
    outputFormat?: boolean
    compressionQuality?: boolean
    preserveDimensions?: boolean
    skipLargerFiles?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type OptimizationSettingsOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shop" | "outputFormat" | "compressionQuality" | "preserveDimensions" | "skipLargerFiles" | "createdAt" | "updatedAt", ExtArgs["result"]["optimizationSettings"]>

  export type $OptimizationSettingsPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "OptimizationSettings"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shop: string
      outputFormat: string
      compressionQuality: number
      preserveDimensions: boolean
      skipLargerFiles: boolean
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["optimizationSettings"]>
    composites: {}
  }

  type OptimizationSettingsGetPayload<S extends boolean | null | undefined | OptimizationSettingsDefaultArgs> = $Result.GetResult<Prisma.$OptimizationSettingsPayload, S>

  type OptimizationSettingsCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<OptimizationSettingsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: OptimizationSettingsCountAggregateInputType | true
    }

  export interface OptimizationSettingsDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['OptimizationSettings'], meta: { name: 'OptimizationSettings' } }
    /**
     * Find zero or one OptimizationSettings that matches the filter.
     * @param {OptimizationSettingsFindUniqueArgs} args - Arguments to find a OptimizationSettings
     * @example
     * // Get one OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends OptimizationSettingsFindUniqueArgs>(args: SelectSubset<T, OptimizationSettingsFindUniqueArgs<ExtArgs>>): Prisma__OptimizationSettingsClient<$Result.GetResult<Prisma.$OptimizationSettingsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one OptimizationSettings that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {OptimizationSettingsFindUniqueOrThrowArgs} args - Arguments to find a OptimizationSettings
     * @example
     * // Get one OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends OptimizationSettingsFindUniqueOrThrowArgs>(args: SelectSubset<T, OptimizationSettingsFindUniqueOrThrowArgs<ExtArgs>>): Prisma__OptimizationSettingsClient<$Result.GetResult<Prisma.$OptimizationSettingsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first OptimizationSettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationSettingsFindFirstArgs} args - Arguments to find a OptimizationSettings
     * @example
     * // Get one OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends OptimizationSettingsFindFirstArgs>(args?: SelectSubset<T, OptimizationSettingsFindFirstArgs<ExtArgs>>): Prisma__OptimizationSettingsClient<$Result.GetResult<Prisma.$OptimizationSettingsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first OptimizationSettings that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationSettingsFindFirstOrThrowArgs} args - Arguments to find a OptimizationSettings
     * @example
     * // Get one OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends OptimizationSettingsFindFirstOrThrowArgs>(args?: SelectSubset<T, OptimizationSettingsFindFirstOrThrowArgs<ExtArgs>>): Prisma__OptimizationSettingsClient<$Result.GetResult<Prisma.$OptimizationSettingsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more OptimizationSettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationSettingsFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.findMany()
     * 
     * // Get first 10 OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const optimizationSettingsWithIdOnly = await prisma.optimizationSettings.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends OptimizationSettingsFindManyArgs>(args?: SelectSubset<T, OptimizationSettingsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OptimizationSettingsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a OptimizationSettings.
     * @param {OptimizationSettingsCreateArgs} args - Arguments to create a OptimizationSettings.
     * @example
     * // Create one OptimizationSettings
     * const OptimizationSettings = await prisma.optimizationSettings.create({
     *   data: {
     *     // ... data to create a OptimizationSettings
     *   }
     * })
     * 
     */
    create<T extends OptimizationSettingsCreateArgs>(args: SelectSubset<T, OptimizationSettingsCreateArgs<ExtArgs>>): Prisma__OptimizationSettingsClient<$Result.GetResult<Prisma.$OptimizationSettingsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many OptimizationSettings.
     * @param {OptimizationSettingsCreateManyArgs} args - Arguments to create many OptimizationSettings.
     * @example
     * // Create many OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends OptimizationSettingsCreateManyArgs>(args?: SelectSubset<T, OptimizationSettingsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many OptimizationSettings and returns the data saved in the database.
     * @param {OptimizationSettingsCreateManyAndReturnArgs} args - Arguments to create many OptimizationSettings.
     * @example
     * // Create many OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many OptimizationSettings and only return the `id`
     * const optimizationSettingsWithIdOnly = await prisma.optimizationSettings.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends OptimizationSettingsCreateManyAndReturnArgs>(args?: SelectSubset<T, OptimizationSettingsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OptimizationSettingsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a OptimizationSettings.
     * @param {OptimizationSettingsDeleteArgs} args - Arguments to delete one OptimizationSettings.
     * @example
     * // Delete one OptimizationSettings
     * const OptimizationSettings = await prisma.optimizationSettings.delete({
     *   where: {
     *     // ... filter to delete one OptimizationSettings
     *   }
     * })
     * 
     */
    delete<T extends OptimizationSettingsDeleteArgs>(args: SelectSubset<T, OptimizationSettingsDeleteArgs<ExtArgs>>): Prisma__OptimizationSettingsClient<$Result.GetResult<Prisma.$OptimizationSettingsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one OptimizationSettings.
     * @param {OptimizationSettingsUpdateArgs} args - Arguments to update one OptimizationSettings.
     * @example
     * // Update one OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends OptimizationSettingsUpdateArgs>(args: SelectSubset<T, OptimizationSettingsUpdateArgs<ExtArgs>>): Prisma__OptimizationSettingsClient<$Result.GetResult<Prisma.$OptimizationSettingsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more OptimizationSettings.
     * @param {OptimizationSettingsDeleteManyArgs} args - Arguments to filter OptimizationSettings to delete.
     * @example
     * // Delete a few OptimizationSettings
     * const { count } = await prisma.optimizationSettings.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends OptimizationSettingsDeleteManyArgs>(args?: SelectSubset<T, OptimizationSettingsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more OptimizationSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationSettingsUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends OptimizationSettingsUpdateManyArgs>(args: SelectSubset<T, OptimizationSettingsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more OptimizationSettings and returns the data updated in the database.
     * @param {OptimizationSettingsUpdateManyAndReturnArgs} args - Arguments to update many OptimizationSettings.
     * @example
     * // Update many OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more OptimizationSettings and only return the `id`
     * const optimizationSettingsWithIdOnly = await prisma.optimizationSettings.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends OptimizationSettingsUpdateManyAndReturnArgs>(args: SelectSubset<T, OptimizationSettingsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OptimizationSettingsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one OptimizationSettings.
     * @param {OptimizationSettingsUpsertArgs} args - Arguments to update or create a OptimizationSettings.
     * @example
     * // Update or create a OptimizationSettings
     * const optimizationSettings = await prisma.optimizationSettings.upsert({
     *   create: {
     *     // ... data to create a OptimizationSettings
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the OptimizationSettings we want to update
     *   }
     * })
     */
    upsert<T extends OptimizationSettingsUpsertArgs>(args: SelectSubset<T, OptimizationSettingsUpsertArgs<ExtArgs>>): Prisma__OptimizationSettingsClient<$Result.GetResult<Prisma.$OptimizationSettingsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of OptimizationSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationSettingsCountArgs} args - Arguments to filter OptimizationSettings to count.
     * @example
     * // Count the number of OptimizationSettings
     * const count = await prisma.optimizationSettings.count({
     *   where: {
     *     // ... the filter for the OptimizationSettings we want to count
     *   }
     * })
    **/
    count<T extends OptimizationSettingsCountArgs>(
      args?: Subset<T, OptimizationSettingsCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], OptimizationSettingsCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a OptimizationSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationSettingsAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends OptimizationSettingsAggregateArgs>(args: Subset<T, OptimizationSettingsAggregateArgs>): Prisma.PrismaPromise<GetOptimizationSettingsAggregateType<T>>

    /**
     * Group by OptimizationSettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OptimizationSettingsGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends OptimizationSettingsGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: OptimizationSettingsGroupByArgs['orderBy'] }
        : { orderBy?: OptimizationSettingsGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, OptimizationSettingsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetOptimizationSettingsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the OptimizationSettings model
   */
  readonly fields: OptimizationSettingsFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for OptimizationSettings.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__OptimizationSettingsClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the OptimizationSettings model
   */
  interface OptimizationSettingsFieldRefs {
    readonly id: FieldRef<"OptimizationSettings", 'String'>
    readonly shop: FieldRef<"OptimizationSettings", 'String'>
    readonly outputFormat: FieldRef<"OptimizationSettings", 'String'>
    readonly compressionQuality: FieldRef<"OptimizationSettings", 'Int'>
    readonly preserveDimensions: FieldRef<"OptimizationSettings", 'Boolean'>
    readonly skipLargerFiles: FieldRef<"OptimizationSettings", 'Boolean'>
    readonly createdAt: FieldRef<"OptimizationSettings", 'DateTime'>
    readonly updatedAt: FieldRef<"OptimizationSettings", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * OptimizationSettings findUnique
   */
  export type OptimizationSettingsFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
    /**
     * Filter, which OptimizationSettings to fetch.
     */
    where: OptimizationSettingsWhereUniqueInput
  }

  /**
   * OptimizationSettings findUniqueOrThrow
   */
  export type OptimizationSettingsFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
    /**
     * Filter, which OptimizationSettings to fetch.
     */
    where: OptimizationSettingsWhereUniqueInput
  }

  /**
   * OptimizationSettings findFirst
   */
  export type OptimizationSettingsFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
    /**
     * Filter, which OptimizationSettings to fetch.
     */
    where?: OptimizationSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OptimizationSettings to fetch.
     */
    orderBy?: OptimizationSettingsOrderByWithRelationInput | OptimizationSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for OptimizationSettings.
     */
    cursor?: OptimizationSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OptimizationSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OptimizationSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of OptimizationSettings.
     */
    distinct?: OptimizationSettingsScalarFieldEnum | OptimizationSettingsScalarFieldEnum[]
  }

  /**
   * OptimizationSettings findFirstOrThrow
   */
  export type OptimizationSettingsFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
    /**
     * Filter, which OptimizationSettings to fetch.
     */
    where?: OptimizationSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OptimizationSettings to fetch.
     */
    orderBy?: OptimizationSettingsOrderByWithRelationInput | OptimizationSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for OptimizationSettings.
     */
    cursor?: OptimizationSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OptimizationSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OptimizationSettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of OptimizationSettings.
     */
    distinct?: OptimizationSettingsScalarFieldEnum | OptimizationSettingsScalarFieldEnum[]
  }

  /**
   * OptimizationSettings findMany
   */
  export type OptimizationSettingsFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
    /**
     * Filter, which OptimizationSettings to fetch.
     */
    where?: OptimizationSettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OptimizationSettings to fetch.
     */
    orderBy?: OptimizationSettingsOrderByWithRelationInput | OptimizationSettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing OptimizationSettings.
     */
    cursor?: OptimizationSettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OptimizationSettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OptimizationSettings.
     */
    skip?: number
    distinct?: OptimizationSettingsScalarFieldEnum | OptimizationSettingsScalarFieldEnum[]
  }

  /**
   * OptimizationSettings create
   */
  export type OptimizationSettingsCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
    /**
     * The data needed to create a OptimizationSettings.
     */
    data: XOR<OptimizationSettingsCreateInput, OptimizationSettingsUncheckedCreateInput>
  }

  /**
   * OptimizationSettings createMany
   */
  export type OptimizationSettingsCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many OptimizationSettings.
     */
    data: OptimizationSettingsCreateManyInput | OptimizationSettingsCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * OptimizationSettings createManyAndReturn
   */
  export type OptimizationSettingsCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
    /**
     * The data used to create many OptimizationSettings.
     */
    data: OptimizationSettingsCreateManyInput | OptimizationSettingsCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * OptimizationSettings update
   */
  export type OptimizationSettingsUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
    /**
     * The data needed to update a OptimizationSettings.
     */
    data: XOR<OptimizationSettingsUpdateInput, OptimizationSettingsUncheckedUpdateInput>
    /**
     * Choose, which OptimizationSettings to update.
     */
    where: OptimizationSettingsWhereUniqueInput
  }

  /**
   * OptimizationSettings updateMany
   */
  export type OptimizationSettingsUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update OptimizationSettings.
     */
    data: XOR<OptimizationSettingsUpdateManyMutationInput, OptimizationSettingsUncheckedUpdateManyInput>
    /**
     * Filter which OptimizationSettings to update
     */
    where?: OptimizationSettingsWhereInput
    /**
     * Limit how many OptimizationSettings to update.
     */
    limit?: number
  }

  /**
   * OptimizationSettings updateManyAndReturn
   */
  export type OptimizationSettingsUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
    /**
     * The data used to update OptimizationSettings.
     */
    data: XOR<OptimizationSettingsUpdateManyMutationInput, OptimizationSettingsUncheckedUpdateManyInput>
    /**
     * Filter which OptimizationSettings to update
     */
    where?: OptimizationSettingsWhereInput
    /**
     * Limit how many OptimizationSettings to update.
     */
    limit?: number
  }

  /**
   * OptimizationSettings upsert
   */
  export type OptimizationSettingsUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
    /**
     * The filter to search for the OptimizationSettings to update in case it exists.
     */
    where: OptimizationSettingsWhereUniqueInput
    /**
     * In case the OptimizationSettings found by the `where` argument doesn't exist, create a new OptimizationSettings with this data.
     */
    create: XOR<OptimizationSettingsCreateInput, OptimizationSettingsUncheckedCreateInput>
    /**
     * In case the OptimizationSettings was found with the provided `where` argument, update it with this data.
     */
    update: XOR<OptimizationSettingsUpdateInput, OptimizationSettingsUncheckedUpdateInput>
  }

  /**
   * OptimizationSettings delete
   */
  export type OptimizationSettingsDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
    /**
     * Filter which OptimizationSettings to delete.
     */
    where: OptimizationSettingsWhereUniqueInput
  }

  /**
   * OptimizationSettings deleteMany
   */
  export type OptimizationSettingsDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which OptimizationSettings to delete
     */
    where?: OptimizationSettingsWhereInput
    /**
     * Limit how many OptimizationSettings to delete.
     */
    limit?: number
  }

  /**
   * OptimizationSettings without action
   */
  export type OptimizationSettingsDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OptimizationSettings
     */
    select?: OptimizationSettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OptimizationSettings
     */
    omit?: OptimizationSettingsOmit<ExtArgs> | null
  }


  /**
   * Model ImageAltTextHistory
   */

  export type AggregateImageAltTextHistory = {
    _count: ImageAltTextHistoryCountAggregateOutputType | null
    _min: ImageAltTextHistoryMinAggregateOutputType | null
    _max: ImageAltTextHistoryMaxAggregateOutputType | null
  }

  export type ImageAltTextHistoryMinAggregateOutputType = {
    id: string | null
    shop: string | null
    fileId: string | null
    previousAltText: string | null
    newAltText: string | null
    source: string | null
    createdAt: Date | null
  }

  export type ImageAltTextHistoryMaxAggregateOutputType = {
    id: string | null
    shop: string | null
    fileId: string | null
    previousAltText: string | null
    newAltText: string | null
    source: string | null
    createdAt: Date | null
  }

  export type ImageAltTextHistoryCountAggregateOutputType = {
    id: number
    shop: number
    fileId: number
    previousAltText: number
    newAltText: number
    source: number
    createdAt: number
    _all: number
  }


  export type ImageAltTextHistoryMinAggregateInputType = {
    id?: true
    shop?: true
    fileId?: true
    previousAltText?: true
    newAltText?: true
    source?: true
    createdAt?: true
  }

  export type ImageAltTextHistoryMaxAggregateInputType = {
    id?: true
    shop?: true
    fileId?: true
    previousAltText?: true
    newAltText?: true
    source?: true
    createdAt?: true
  }

  export type ImageAltTextHistoryCountAggregateInputType = {
    id?: true
    shop?: true
    fileId?: true
    previousAltText?: true
    newAltText?: true
    source?: true
    createdAt?: true
    _all?: true
  }

  export type ImageAltTextHistoryAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ImageAltTextHistory to aggregate.
     */
    where?: ImageAltTextHistoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageAltTextHistories to fetch.
     */
    orderBy?: ImageAltTextHistoryOrderByWithRelationInput | ImageAltTextHistoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ImageAltTextHistoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageAltTextHistories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageAltTextHistories.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ImageAltTextHistories
    **/
    _count?: true | ImageAltTextHistoryCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ImageAltTextHistoryMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ImageAltTextHistoryMaxAggregateInputType
  }

  export type GetImageAltTextHistoryAggregateType<T extends ImageAltTextHistoryAggregateArgs> = {
        [P in keyof T & keyof AggregateImageAltTextHistory]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateImageAltTextHistory[P]>
      : GetScalarType<T[P], AggregateImageAltTextHistory[P]>
  }




  export type ImageAltTextHistoryGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ImageAltTextHistoryWhereInput
    orderBy?: ImageAltTextHistoryOrderByWithAggregationInput | ImageAltTextHistoryOrderByWithAggregationInput[]
    by: ImageAltTextHistoryScalarFieldEnum[] | ImageAltTextHistoryScalarFieldEnum
    having?: ImageAltTextHistoryScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ImageAltTextHistoryCountAggregateInputType | true
    _min?: ImageAltTextHistoryMinAggregateInputType
    _max?: ImageAltTextHistoryMaxAggregateInputType
  }

  export type ImageAltTextHistoryGroupByOutputType = {
    id: string
    shop: string
    fileId: string
    previousAltText: string | null
    newAltText: string
    source: string
    createdAt: Date
    _count: ImageAltTextHistoryCountAggregateOutputType | null
    _min: ImageAltTextHistoryMinAggregateOutputType | null
    _max: ImageAltTextHistoryMaxAggregateOutputType | null
  }

  type GetImageAltTextHistoryGroupByPayload<T extends ImageAltTextHistoryGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ImageAltTextHistoryGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ImageAltTextHistoryGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ImageAltTextHistoryGroupByOutputType[P]>
            : GetScalarType<T[P], ImageAltTextHistoryGroupByOutputType[P]>
        }
      >
    >


  export type ImageAltTextHistorySelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    fileId?: boolean
    previousAltText?: boolean
    newAltText?: boolean
    source?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["imageAltTextHistory"]>

  export type ImageAltTextHistorySelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    fileId?: boolean
    previousAltText?: boolean
    newAltText?: boolean
    source?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["imageAltTextHistory"]>

  export type ImageAltTextHistorySelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shop?: boolean
    fileId?: boolean
    previousAltText?: boolean
    newAltText?: boolean
    source?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["imageAltTextHistory"]>

  export type ImageAltTextHistorySelectScalar = {
    id?: boolean
    shop?: boolean
    fileId?: boolean
    previousAltText?: boolean
    newAltText?: boolean
    source?: boolean
    createdAt?: boolean
  }

  export type ImageAltTextHistoryOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shop" | "fileId" | "previousAltText" | "newAltText" | "source" | "createdAt", ExtArgs["result"]["imageAltTextHistory"]>

  export type $ImageAltTextHistoryPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ImageAltTextHistory"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shop: string
      fileId: string
      previousAltText: string | null
      newAltText: string
      source: string
      createdAt: Date
    }, ExtArgs["result"]["imageAltTextHistory"]>
    composites: {}
  }

  type ImageAltTextHistoryGetPayload<S extends boolean | null | undefined | ImageAltTextHistoryDefaultArgs> = $Result.GetResult<Prisma.$ImageAltTextHistoryPayload, S>

  type ImageAltTextHistoryCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ImageAltTextHistoryFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ImageAltTextHistoryCountAggregateInputType | true
    }

  export interface ImageAltTextHistoryDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ImageAltTextHistory'], meta: { name: 'ImageAltTextHistory' } }
    /**
     * Find zero or one ImageAltTextHistory that matches the filter.
     * @param {ImageAltTextHistoryFindUniqueArgs} args - Arguments to find a ImageAltTextHistory
     * @example
     * // Get one ImageAltTextHistory
     * const imageAltTextHistory = await prisma.imageAltTextHistory.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ImageAltTextHistoryFindUniqueArgs>(args: SelectSubset<T, ImageAltTextHistoryFindUniqueArgs<ExtArgs>>): Prisma__ImageAltTextHistoryClient<$Result.GetResult<Prisma.$ImageAltTextHistoryPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ImageAltTextHistory that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ImageAltTextHistoryFindUniqueOrThrowArgs} args - Arguments to find a ImageAltTextHistory
     * @example
     * // Get one ImageAltTextHistory
     * const imageAltTextHistory = await prisma.imageAltTextHistory.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ImageAltTextHistoryFindUniqueOrThrowArgs>(args: SelectSubset<T, ImageAltTextHistoryFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ImageAltTextHistoryClient<$Result.GetResult<Prisma.$ImageAltTextHistoryPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ImageAltTextHistory that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageAltTextHistoryFindFirstArgs} args - Arguments to find a ImageAltTextHistory
     * @example
     * // Get one ImageAltTextHistory
     * const imageAltTextHistory = await prisma.imageAltTextHistory.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ImageAltTextHistoryFindFirstArgs>(args?: SelectSubset<T, ImageAltTextHistoryFindFirstArgs<ExtArgs>>): Prisma__ImageAltTextHistoryClient<$Result.GetResult<Prisma.$ImageAltTextHistoryPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ImageAltTextHistory that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageAltTextHistoryFindFirstOrThrowArgs} args - Arguments to find a ImageAltTextHistory
     * @example
     * // Get one ImageAltTextHistory
     * const imageAltTextHistory = await prisma.imageAltTextHistory.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ImageAltTextHistoryFindFirstOrThrowArgs>(args?: SelectSubset<T, ImageAltTextHistoryFindFirstOrThrowArgs<ExtArgs>>): Prisma__ImageAltTextHistoryClient<$Result.GetResult<Prisma.$ImageAltTextHistoryPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ImageAltTextHistories that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageAltTextHistoryFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ImageAltTextHistories
     * const imageAltTextHistories = await prisma.imageAltTextHistory.findMany()
     * 
     * // Get first 10 ImageAltTextHistories
     * const imageAltTextHistories = await prisma.imageAltTextHistory.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const imageAltTextHistoryWithIdOnly = await prisma.imageAltTextHistory.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ImageAltTextHistoryFindManyArgs>(args?: SelectSubset<T, ImageAltTextHistoryFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageAltTextHistoryPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ImageAltTextHistory.
     * @param {ImageAltTextHistoryCreateArgs} args - Arguments to create a ImageAltTextHistory.
     * @example
     * // Create one ImageAltTextHistory
     * const ImageAltTextHistory = await prisma.imageAltTextHistory.create({
     *   data: {
     *     // ... data to create a ImageAltTextHistory
     *   }
     * })
     * 
     */
    create<T extends ImageAltTextHistoryCreateArgs>(args: SelectSubset<T, ImageAltTextHistoryCreateArgs<ExtArgs>>): Prisma__ImageAltTextHistoryClient<$Result.GetResult<Prisma.$ImageAltTextHistoryPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ImageAltTextHistories.
     * @param {ImageAltTextHistoryCreateManyArgs} args - Arguments to create many ImageAltTextHistories.
     * @example
     * // Create many ImageAltTextHistories
     * const imageAltTextHistory = await prisma.imageAltTextHistory.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ImageAltTextHistoryCreateManyArgs>(args?: SelectSubset<T, ImageAltTextHistoryCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ImageAltTextHistories and returns the data saved in the database.
     * @param {ImageAltTextHistoryCreateManyAndReturnArgs} args - Arguments to create many ImageAltTextHistories.
     * @example
     * // Create many ImageAltTextHistories
     * const imageAltTextHistory = await prisma.imageAltTextHistory.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ImageAltTextHistories and only return the `id`
     * const imageAltTextHistoryWithIdOnly = await prisma.imageAltTextHistory.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ImageAltTextHistoryCreateManyAndReturnArgs>(args?: SelectSubset<T, ImageAltTextHistoryCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageAltTextHistoryPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a ImageAltTextHistory.
     * @param {ImageAltTextHistoryDeleteArgs} args - Arguments to delete one ImageAltTextHistory.
     * @example
     * // Delete one ImageAltTextHistory
     * const ImageAltTextHistory = await prisma.imageAltTextHistory.delete({
     *   where: {
     *     // ... filter to delete one ImageAltTextHistory
     *   }
     * })
     * 
     */
    delete<T extends ImageAltTextHistoryDeleteArgs>(args: SelectSubset<T, ImageAltTextHistoryDeleteArgs<ExtArgs>>): Prisma__ImageAltTextHistoryClient<$Result.GetResult<Prisma.$ImageAltTextHistoryPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ImageAltTextHistory.
     * @param {ImageAltTextHistoryUpdateArgs} args - Arguments to update one ImageAltTextHistory.
     * @example
     * // Update one ImageAltTextHistory
     * const imageAltTextHistory = await prisma.imageAltTextHistory.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ImageAltTextHistoryUpdateArgs>(args: SelectSubset<T, ImageAltTextHistoryUpdateArgs<ExtArgs>>): Prisma__ImageAltTextHistoryClient<$Result.GetResult<Prisma.$ImageAltTextHistoryPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ImageAltTextHistories.
     * @param {ImageAltTextHistoryDeleteManyArgs} args - Arguments to filter ImageAltTextHistories to delete.
     * @example
     * // Delete a few ImageAltTextHistories
     * const { count } = await prisma.imageAltTextHistory.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ImageAltTextHistoryDeleteManyArgs>(args?: SelectSubset<T, ImageAltTextHistoryDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ImageAltTextHistories.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageAltTextHistoryUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ImageAltTextHistories
     * const imageAltTextHistory = await prisma.imageAltTextHistory.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ImageAltTextHistoryUpdateManyArgs>(args: SelectSubset<T, ImageAltTextHistoryUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ImageAltTextHistories and returns the data updated in the database.
     * @param {ImageAltTextHistoryUpdateManyAndReturnArgs} args - Arguments to update many ImageAltTextHistories.
     * @example
     * // Update many ImageAltTextHistories
     * const imageAltTextHistory = await prisma.imageAltTextHistory.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more ImageAltTextHistories and only return the `id`
     * const imageAltTextHistoryWithIdOnly = await prisma.imageAltTextHistory.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ImageAltTextHistoryUpdateManyAndReturnArgs>(args: SelectSubset<T, ImageAltTextHistoryUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ImageAltTextHistoryPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one ImageAltTextHistory.
     * @param {ImageAltTextHistoryUpsertArgs} args - Arguments to update or create a ImageAltTextHistory.
     * @example
     * // Update or create a ImageAltTextHistory
     * const imageAltTextHistory = await prisma.imageAltTextHistory.upsert({
     *   create: {
     *     // ... data to create a ImageAltTextHistory
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ImageAltTextHistory we want to update
     *   }
     * })
     */
    upsert<T extends ImageAltTextHistoryUpsertArgs>(args: SelectSubset<T, ImageAltTextHistoryUpsertArgs<ExtArgs>>): Prisma__ImageAltTextHistoryClient<$Result.GetResult<Prisma.$ImageAltTextHistoryPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ImageAltTextHistories.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageAltTextHistoryCountArgs} args - Arguments to filter ImageAltTextHistories to count.
     * @example
     * // Count the number of ImageAltTextHistories
     * const count = await prisma.imageAltTextHistory.count({
     *   where: {
     *     // ... the filter for the ImageAltTextHistories we want to count
     *   }
     * })
    **/
    count<T extends ImageAltTextHistoryCountArgs>(
      args?: Subset<T, ImageAltTextHistoryCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ImageAltTextHistoryCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ImageAltTextHistory.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageAltTextHistoryAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ImageAltTextHistoryAggregateArgs>(args: Subset<T, ImageAltTextHistoryAggregateArgs>): Prisma.PrismaPromise<GetImageAltTextHistoryAggregateType<T>>

    /**
     * Group by ImageAltTextHistory.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ImageAltTextHistoryGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ImageAltTextHistoryGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ImageAltTextHistoryGroupByArgs['orderBy'] }
        : { orderBy?: ImageAltTextHistoryGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ImageAltTextHistoryGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetImageAltTextHistoryGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ImageAltTextHistory model
   */
  readonly fields: ImageAltTextHistoryFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ImageAltTextHistory.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ImageAltTextHistoryClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ImageAltTextHistory model
   */
  interface ImageAltTextHistoryFieldRefs {
    readonly id: FieldRef<"ImageAltTextHistory", 'String'>
    readonly shop: FieldRef<"ImageAltTextHistory", 'String'>
    readonly fileId: FieldRef<"ImageAltTextHistory", 'String'>
    readonly previousAltText: FieldRef<"ImageAltTextHistory", 'String'>
    readonly newAltText: FieldRef<"ImageAltTextHistory", 'String'>
    readonly source: FieldRef<"ImageAltTextHistory", 'String'>
    readonly createdAt: FieldRef<"ImageAltTextHistory", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ImageAltTextHistory findUnique
   */
  export type ImageAltTextHistoryFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
    /**
     * Filter, which ImageAltTextHistory to fetch.
     */
    where: ImageAltTextHistoryWhereUniqueInput
  }

  /**
   * ImageAltTextHistory findUniqueOrThrow
   */
  export type ImageAltTextHistoryFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
    /**
     * Filter, which ImageAltTextHistory to fetch.
     */
    where: ImageAltTextHistoryWhereUniqueInput
  }

  /**
   * ImageAltTextHistory findFirst
   */
  export type ImageAltTextHistoryFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
    /**
     * Filter, which ImageAltTextHistory to fetch.
     */
    where?: ImageAltTextHistoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageAltTextHistories to fetch.
     */
    orderBy?: ImageAltTextHistoryOrderByWithRelationInput | ImageAltTextHistoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ImageAltTextHistories.
     */
    cursor?: ImageAltTextHistoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageAltTextHistories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageAltTextHistories.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ImageAltTextHistories.
     */
    distinct?: ImageAltTextHistoryScalarFieldEnum | ImageAltTextHistoryScalarFieldEnum[]
  }

  /**
   * ImageAltTextHistory findFirstOrThrow
   */
  export type ImageAltTextHistoryFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
    /**
     * Filter, which ImageAltTextHistory to fetch.
     */
    where?: ImageAltTextHistoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageAltTextHistories to fetch.
     */
    orderBy?: ImageAltTextHistoryOrderByWithRelationInput | ImageAltTextHistoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ImageAltTextHistories.
     */
    cursor?: ImageAltTextHistoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageAltTextHistories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageAltTextHistories.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ImageAltTextHistories.
     */
    distinct?: ImageAltTextHistoryScalarFieldEnum | ImageAltTextHistoryScalarFieldEnum[]
  }

  /**
   * ImageAltTextHistory findMany
   */
  export type ImageAltTextHistoryFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
    /**
     * Filter, which ImageAltTextHistories to fetch.
     */
    where?: ImageAltTextHistoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ImageAltTextHistories to fetch.
     */
    orderBy?: ImageAltTextHistoryOrderByWithRelationInput | ImageAltTextHistoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ImageAltTextHistories.
     */
    cursor?: ImageAltTextHistoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ImageAltTextHistories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ImageAltTextHistories.
     */
    skip?: number
    distinct?: ImageAltTextHistoryScalarFieldEnum | ImageAltTextHistoryScalarFieldEnum[]
  }

  /**
   * ImageAltTextHistory create
   */
  export type ImageAltTextHistoryCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
    /**
     * The data needed to create a ImageAltTextHistory.
     */
    data: XOR<ImageAltTextHistoryCreateInput, ImageAltTextHistoryUncheckedCreateInput>
  }

  /**
   * ImageAltTextHistory createMany
   */
  export type ImageAltTextHistoryCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ImageAltTextHistories.
     */
    data: ImageAltTextHistoryCreateManyInput | ImageAltTextHistoryCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ImageAltTextHistory createManyAndReturn
   */
  export type ImageAltTextHistoryCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
    /**
     * The data used to create many ImageAltTextHistories.
     */
    data: ImageAltTextHistoryCreateManyInput | ImageAltTextHistoryCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ImageAltTextHistory update
   */
  export type ImageAltTextHistoryUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
    /**
     * The data needed to update a ImageAltTextHistory.
     */
    data: XOR<ImageAltTextHistoryUpdateInput, ImageAltTextHistoryUncheckedUpdateInput>
    /**
     * Choose, which ImageAltTextHistory to update.
     */
    where: ImageAltTextHistoryWhereUniqueInput
  }

  /**
   * ImageAltTextHistory updateMany
   */
  export type ImageAltTextHistoryUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ImageAltTextHistories.
     */
    data: XOR<ImageAltTextHistoryUpdateManyMutationInput, ImageAltTextHistoryUncheckedUpdateManyInput>
    /**
     * Filter which ImageAltTextHistories to update
     */
    where?: ImageAltTextHistoryWhereInput
    /**
     * Limit how many ImageAltTextHistories to update.
     */
    limit?: number
  }

  /**
   * ImageAltTextHistory updateManyAndReturn
   */
  export type ImageAltTextHistoryUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
    /**
     * The data used to update ImageAltTextHistories.
     */
    data: XOR<ImageAltTextHistoryUpdateManyMutationInput, ImageAltTextHistoryUncheckedUpdateManyInput>
    /**
     * Filter which ImageAltTextHistories to update
     */
    where?: ImageAltTextHistoryWhereInput
    /**
     * Limit how many ImageAltTextHistories to update.
     */
    limit?: number
  }

  /**
   * ImageAltTextHistory upsert
   */
  export type ImageAltTextHistoryUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
    /**
     * The filter to search for the ImageAltTextHistory to update in case it exists.
     */
    where: ImageAltTextHistoryWhereUniqueInput
    /**
     * In case the ImageAltTextHistory found by the `where` argument doesn't exist, create a new ImageAltTextHistory with this data.
     */
    create: XOR<ImageAltTextHistoryCreateInput, ImageAltTextHistoryUncheckedCreateInput>
    /**
     * In case the ImageAltTextHistory was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ImageAltTextHistoryUpdateInput, ImageAltTextHistoryUncheckedUpdateInput>
  }

  /**
   * ImageAltTextHistory delete
   */
  export type ImageAltTextHistoryDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
    /**
     * Filter which ImageAltTextHistory to delete.
     */
    where: ImageAltTextHistoryWhereUniqueInput
  }

  /**
   * ImageAltTextHistory deleteMany
   */
  export type ImageAltTextHistoryDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ImageAltTextHistories to delete
     */
    where?: ImageAltTextHistoryWhereInput
    /**
     * Limit how many ImageAltTextHistories to delete.
     */
    limit?: number
  }

  /**
   * ImageAltTextHistory without action
   */
  export type ImageAltTextHistoryDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ImageAltTextHistory
     */
    select?: ImageAltTextHistorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ImageAltTextHistory
     */
    omit?: ImageAltTextHistoryOmit<ExtArgs> | null
  }


  /**
   * Model Subscription
   */

  export type AggregateSubscription = {
    _count: SubscriptionCountAggregateOutputType | null
    _avg: SubscriptionAvgAggregateOutputType | null
    _sum: SubscriptionSumAggregateOutputType | null
    _min: SubscriptionMinAggregateOutputType | null
    _max: SubscriptionMaxAggregateOutputType | null
  }

  export type SubscriptionAvgAggregateOutputType = {
    price: number | null
  }

  export type SubscriptionSumAggregateOutputType = {
    price: number | null
  }

  export type SubscriptionMinAggregateOutputType = {
    id: string | null
    shopId: string | null
    shopifySubscriptionId: string | null
    plan: $Enums.PlanTier | null
    status: $Enums.SubscriptionStatus | null
    billingInterval: string | null
    price: number | null
    currency: string | null
    currentPeriodEnd: Date | null
    activatedAt: Date | null
    cancelledAt: Date | null
    pendingPlan: $Enums.PlanTier | null
    pendingShopifySubscriptionId: string | null
    shopifyEventUpdatedAt: Date | null
    lastSyncedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type SubscriptionMaxAggregateOutputType = {
    id: string | null
    shopId: string | null
    shopifySubscriptionId: string | null
    plan: $Enums.PlanTier | null
    status: $Enums.SubscriptionStatus | null
    billingInterval: string | null
    price: number | null
    currency: string | null
    currentPeriodEnd: Date | null
    activatedAt: Date | null
    cancelledAt: Date | null
    pendingPlan: $Enums.PlanTier | null
    pendingShopifySubscriptionId: string | null
    shopifyEventUpdatedAt: Date | null
    lastSyncedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type SubscriptionCountAggregateOutputType = {
    id: number
    shopId: number
    shopifySubscriptionId: number
    plan: number
    status: number
    billingInterval: number
    price: number
    currency: number
    currentPeriodEnd: number
    activatedAt: number
    cancelledAt: number
    pendingPlan: number
    pendingShopifySubscriptionId: number
    shopifyEventUpdatedAt: number
    lastSyncedAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type SubscriptionAvgAggregateInputType = {
    price?: true
  }

  export type SubscriptionSumAggregateInputType = {
    price?: true
  }

  export type SubscriptionMinAggregateInputType = {
    id?: true
    shopId?: true
    shopifySubscriptionId?: true
    plan?: true
    status?: true
    billingInterval?: true
    price?: true
    currency?: true
    currentPeriodEnd?: true
    activatedAt?: true
    cancelledAt?: true
    pendingPlan?: true
    pendingShopifySubscriptionId?: true
    shopifyEventUpdatedAt?: true
    lastSyncedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type SubscriptionMaxAggregateInputType = {
    id?: true
    shopId?: true
    shopifySubscriptionId?: true
    plan?: true
    status?: true
    billingInterval?: true
    price?: true
    currency?: true
    currentPeriodEnd?: true
    activatedAt?: true
    cancelledAt?: true
    pendingPlan?: true
    pendingShopifySubscriptionId?: true
    shopifyEventUpdatedAt?: true
    lastSyncedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type SubscriptionCountAggregateInputType = {
    id?: true
    shopId?: true
    shopifySubscriptionId?: true
    plan?: true
    status?: true
    billingInterval?: true
    price?: true
    currency?: true
    currentPeriodEnd?: true
    activatedAt?: true
    cancelledAt?: true
    pendingPlan?: true
    pendingShopifySubscriptionId?: true
    shopifyEventUpdatedAt?: true
    lastSyncedAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type SubscriptionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Subscription to aggregate.
     */
    where?: SubscriptionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Subscriptions to fetch.
     */
    orderBy?: SubscriptionOrderByWithRelationInput | SubscriptionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: SubscriptionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Subscriptions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Subscriptions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Subscriptions
    **/
    _count?: true | SubscriptionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: SubscriptionAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: SubscriptionSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: SubscriptionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: SubscriptionMaxAggregateInputType
  }

  export type GetSubscriptionAggregateType<T extends SubscriptionAggregateArgs> = {
        [P in keyof T & keyof AggregateSubscription]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSubscription[P]>
      : GetScalarType<T[P], AggregateSubscription[P]>
  }




  export type SubscriptionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SubscriptionWhereInput
    orderBy?: SubscriptionOrderByWithAggregationInput | SubscriptionOrderByWithAggregationInput[]
    by: SubscriptionScalarFieldEnum[] | SubscriptionScalarFieldEnum
    having?: SubscriptionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: SubscriptionCountAggregateInputType | true
    _avg?: SubscriptionAvgAggregateInputType
    _sum?: SubscriptionSumAggregateInputType
    _min?: SubscriptionMinAggregateInputType
    _max?: SubscriptionMaxAggregateInputType
  }

  export type SubscriptionGroupByOutputType = {
    id: string
    shopId: string
    shopifySubscriptionId: string | null
    plan: $Enums.PlanTier
    status: $Enums.SubscriptionStatus
    billingInterval: string
    price: number
    currency: string
    currentPeriodEnd: Date | null
    activatedAt: Date | null
    cancelledAt: Date | null
    pendingPlan: $Enums.PlanTier | null
    pendingShopifySubscriptionId: string | null
    shopifyEventUpdatedAt: Date | null
    lastSyncedAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: SubscriptionCountAggregateOutputType | null
    _avg: SubscriptionAvgAggregateOutputType | null
    _sum: SubscriptionSumAggregateOutputType | null
    _min: SubscriptionMinAggregateOutputType | null
    _max: SubscriptionMaxAggregateOutputType | null
  }

  type GetSubscriptionGroupByPayload<T extends SubscriptionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SubscriptionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof SubscriptionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], SubscriptionGroupByOutputType[P]>
            : GetScalarType<T[P], SubscriptionGroupByOutputType[P]>
        }
      >
    >


  export type SubscriptionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    shopifySubscriptionId?: boolean
    plan?: boolean
    status?: boolean
    billingInterval?: boolean
    price?: boolean
    currency?: boolean
    currentPeriodEnd?: boolean
    activatedAt?: boolean
    cancelledAt?: boolean
    pendingPlan?: boolean
    pendingShopifySubscriptionId?: boolean
    shopifyEventUpdatedAt?: boolean
    lastSyncedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["subscription"]>

  export type SubscriptionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    shopifySubscriptionId?: boolean
    plan?: boolean
    status?: boolean
    billingInterval?: boolean
    price?: boolean
    currency?: boolean
    currentPeriodEnd?: boolean
    activatedAt?: boolean
    cancelledAt?: boolean
    pendingPlan?: boolean
    pendingShopifySubscriptionId?: boolean
    shopifyEventUpdatedAt?: boolean
    lastSyncedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["subscription"]>

  export type SubscriptionSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    shopifySubscriptionId?: boolean
    plan?: boolean
    status?: boolean
    billingInterval?: boolean
    price?: boolean
    currency?: boolean
    currentPeriodEnd?: boolean
    activatedAt?: boolean
    cancelledAt?: boolean
    pendingPlan?: boolean
    pendingShopifySubscriptionId?: boolean
    shopifyEventUpdatedAt?: boolean
    lastSyncedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["subscription"]>

  export type SubscriptionSelectScalar = {
    id?: boolean
    shopId?: boolean
    shopifySubscriptionId?: boolean
    plan?: boolean
    status?: boolean
    billingInterval?: boolean
    price?: boolean
    currency?: boolean
    currentPeriodEnd?: boolean
    activatedAt?: boolean
    cancelledAt?: boolean
    pendingPlan?: boolean
    pendingShopifySubscriptionId?: boolean
    shopifyEventUpdatedAt?: boolean
    lastSyncedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type SubscriptionOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shopId" | "shopifySubscriptionId" | "plan" | "status" | "billingInterval" | "price" | "currency" | "currentPeriodEnd" | "activatedAt" | "cancelledAt" | "pendingPlan" | "pendingShopifySubscriptionId" | "shopifyEventUpdatedAt" | "lastSyncedAt" | "createdAt" | "updatedAt", ExtArgs["result"]["subscription"]>
  export type SubscriptionInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type SubscriptionIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type SubscriptionIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }

  export type $SubscriptionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Subscription"
    objects: {
      shop: Prisma.$ShopPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shopId: string
      shopifySubscriptionId: string | null
      plan: $Enums.PlanTier
      status: $Enums.SubscriptionStatus
      billingInterval: string
      price: number
      currency: string
      currentPeriodEnd: Date | null
      activatedAt: Date | null
      cancelledAt: Date | null
      pendingPlan: $Enums.PlanTier | null
      pendingShopifySubscriptionId: string | null
      shopifyEventUpdatedAt: Date | null
      lastSyncedAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["subscription"]>
    composites: {}
  }

  type SubscriptionGetPayload<S extends boolean | null | undefined | SubscriptionDefaultArgs> = $Result.GetResult<Prisma.$SubscriptionPayload, S>

  type SubscriptionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<SubscriptionFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: SubscriptionCountAggregateInputType | true
    }

  export interface SubscriptionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Subscription'], meta: { name: 'Subscription' } }
    /**
     * Find zero or one Subscription that matches the filter.
     * @param {SubscriptionFindUniqueArgs} args - Arguments to find a Subscription
     * @example
     * // Get one Subscription
     * const subscription = await prisma.subscription.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SubscriptionFindUniqueArgs>(args: SelectSubset<T, SubscriptionFindUniqueArgs<ExtArgs>>): Prisma__SubscriptionClient<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Subscription that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {SubscriptionFindUniqueOrThrowArgs} args - Arguments to find a Subscription
     * @example
     * // Get one Subscription
     * const subscription = await prisma.subscription.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SubscriptionFindUniqueOrThrowArgs>(args: SelectSubset<T, SubscriptionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__SubscriptionClient<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Subscription that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubscriptionFindFirstArgs} args - Arguments to find a Subscription
     * @example
     * // Get one Subscription
     * const subscription = await prisma.subscription.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SubscriptionFindFirstArgs>(args?: SelectSubset<T, SubscriptionFindFirstArgs<ExtArgs>>): Prisma__SubscriptionClient<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Subscription that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubscriptionFindFirstOrThrowArgs} args - Arguments to find a Subscription
     * @example
     * // Get one Subscription
     * const subscription = await prisma.subscription.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SubscriptionFindFirstOrThrowArgs>(args?: SelectSubset<T, SubscriptionFindFirstOrThrowArgs<ExtArgs>>): Prisma__SubscriptionClient<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Subscriptions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubscriptionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Subscriptions
     * const subscriptions = await prisma.subscription.findMany()
     * 
     * // Get first 10 Subscriptions
     * const subscriptions = await prisma.subscription.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const subscriptionWithIdOnly = await prisma.subscription.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends SubscriptionFindManyArgs>(args?: SelectSubset<T, SubscriptionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Subscription.
     * @param {SubscriptionCreateArgs} args - Arguments to create a Subscription.
     * @example
     * // Create one Subscription
     * const Subscription = await prisma.subscription.create({
     *   data: {
     *     // ... data to create a Subscription
     *   }
     * })
     * 
     */
    create<T extends SubscriptionCreateArgs>(args: SelectSubset<T, SubscriptionCreateArgs<ExtArgs>>): Prisma__SubscriptionClient<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Subscriptions.
     * @param {SubscriptionCreateManyArgs} args - Arguments to create many Subscriptions.
     * @example
     * // Create many Subscriptions
     * const subscription = await prisma.subscription.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends SubscriptionCreateManyArgs>(args?: SelectSubset<T, SubscriptionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Subscriptions and returns the data saved in the database.
     * @param {SubscriptionCreateManyAndReturnArgs} args - Arguments to create many Subscriptions.
     * @example
     * // Create many Subscriptions
     * const subscription = await prisma.subscription.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Subscriptions and only return the `id`
     * const subscriptionWithIdOnly = await prisma.subscription.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends SubscriptionCreateManyAndReturnArgs>(args?: SelectSubset<T, SubscriptionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Subscription.
     * @param {SubscriptionDeleteArgs} args - Arguments to delete one Subscription.
     * @example
     * // Delete one Subscription
     * const Subscription = await prisma.subscription.delete({
     *   where: {
     *     // ... filter to delete one Subscription
     *   }
     * })
     * 
     */
    delete<T extends SubscriptionDeleteArgs>(args: SelectSubset<T, SubscriptionDeleteArgs<ExtArgs>>): Prisma__SubscriptionClient<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Subscription.
     * @param {SubscriptionUpdateArgs} args - Arguments to update one Subscription.
     * @example
     * // Update one Subscription
     * const subscription = await prisma.subscription.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends SubscriptionUpdateArgs>(args: SelectSubset<T, SubscriptionUpdateArgs<ExtArgs>>): Prisma__SubscriptionClient<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Subscriptions.
     * @param {SubscriptionDeleteManyArgs} args - Arguments to filter Subscriptions to delete.
     * @example
     * // Delete a few Subscriptions
     * const { count } = await prisma.subscription.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends SubscriptionDeleteManyArgs>(args?: SelectSubset<T, SubscriptionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Subscriptions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubscriptionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Subscriptions
     * const subscription = await prisma.subscription.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends SubscriptionUpdateManyArgs>(args: SelectSubset<T, SubscriptionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Subscriptions and returns the data updated in the database.
     * @param {SubscriptionUpdateManyAndReturnArgs} args - Arguments to update many Subscriptions.
     * @example
     * // Update many Subscriptions
     * const subscription = await prisma.subscription.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Subscriptions and only return the `id`
     * const subscriptionWithIdOnly = await prisma.subscription.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends SubscriptionUpdateManyAndReturnArgs>(args: SelectSubset<T, SubscriptionUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Subscription.
     * @param {SubscriptionUpsertArgs} args - Arguments to update or create a Subscription.
     * @example
     * // Update or create a Subscription
     * const subscription = await prisma.subscription.upsert({
     *   create: {
     *     // ... data to create a Subscription
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Subscription we want to update
     *   }
     * })
     */
    upsert<T extends SubscriptionUpsertArgs>(args: SelectSubset<T, SubscriptionUpsertArgs<ExtArgs>>): Prisma__SubscriptionClient<$Result.GetResult<Prisma.$SubscriptionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Subscriptions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubscriptionCountArgs} args - Arguments to filter Subscriptions to count.
     * @example
     * // Count the number of Subscriptions
     * const count = await prisma.subscription.count({
     *   where: {
     *     // ... the filter for the Subscriptions we want to count
     *   }
     * })
    **/
    count<T extends SubscriptionCountArgs>(
      args?: Subset<T, SubscriptionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], SubscriptionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Subscription.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubscriptionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends SubscriptionAggregateArgs>(args: Subset<T, SubscriptionAggregateArgs>): Prisma.PrismaPromise<GetSubscriptionAggregateType<T>>

    /**
     * Group by Subscription.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubscriptionGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends SubscriptionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: SubscriptionGroupByArgs['orderBy'] }
        : { orderBy?: SubscriptionGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, SubscriptionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetSubscriptionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Subscription model
   */
  readonly fields: SubscriptionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Subscription.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SubscriptionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    shop<T extends ShopDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ShopDefaultArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Subscription model
   */
  interface SubscriptionFieldRefs {
    readonly id: FieldRef<"Subscription", 'String'>
    readonly shopId: FieldRef<"Subscription", 'String'>
    readonly shopifySubscriptionId: FieldRef<"Subscription", 'String'>
    readonly plan: FieldRef<"Subscription", 'PlanTier'>
    readonly status: FieldRef<"Subscription", 'SubscriptionStatus'>
    readonly billingInterval: FieldRef<"Subscription", 'String'>
    readonly price: FieldRef<"Subscription", 'Float'>
    readonly currency: FieldRef<"Subscription", 'String'>
    readonly currentPeriodEnd: FieldRef<"Subscription", 'DateTime'>
    readonly activatedAt: FieldRef<"Subscription", 'DateTime'>
    readonly cancelledAt: FieldRef<"Subscription", 'DateTime'>
    readonly pendingPlan: FieldRef<"Subscription", 'PlanTier'>
    readonly pendingShopifySubscriptionId: FieldRef<"Subscription", 'String'>
    readonly shopifyEventUpdatedAt: FieldRef<"Subscription", 'DateTime'>
    readonly lastSyncedAt: FieldRef<"Subscription", 'DateTime'>
    readonly createdAt: FieldRef<"Subscription", 'DateTime'>
    readonly updatedAt: FieldRef<"Subscription", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Subscription findUnique
   */
  export type SubscriptionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionInclude<ExtArgs> | null
    /**
     * Filter, which Subscription to fetch.
     */
    where: SubscriptionWhereUniqueInput
  }

  /**
   * Subscription findUniqueOrThrow
   */
  export type SubscriptionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionInclude<ExtArgs> | null
    /**
     * Filter, which Subscription to fetch.
     */
    where: SubscriptionWhereUniqueInput
  }

  /**
   * Subscription findFirst
   */
  export type SubscriptionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionInclude<ExtArgs> | null
    /**
     * Filter, which Subscription to fetch.
     */
    where?: SubscriptionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Subscriptions to fetch.
     */
    orderBy?: SubscriptionOrderByWithRelationInput | SubscriptionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Subscriptions.
     */
    cursor?: SubscriptionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Subscriptions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Subscriptions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Subscriptions.
     */
    distinct?: SubscriptionScalarFieldEnum | SubscriptionScalarFieldEnum[]
  }

  /**
   * Subscription findFirstOrThrow
   */
  export type SubscriptionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionInclude<ExtArgs> | null
    /**
     * Filter, which Subscription to fetch.
     */
    where?: SubscriptionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Subscriptions to fetch.
     */
    orderBy?: SubscriptionOrderByWithRelationInput | SubscriptionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Subscriptions.
     */
    cursor?: SubscriptionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Subscriptions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Subscriptions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Subscriptions.
     */
    distinct?: SubscriptionScalarFieldEnum | SubscriptionScalarFieldEnum[]
  }

  /**
   * Subscription findMany
   */
  export type SubscriptionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionInclude<ExtArgs> | null
    /**
     * Filter, which Subscriptions to fetch.
     */
    where?: SubscriptionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Subscriptions to fetch.
     */
    orderBy?: SubscriptionOrderByWithRelationInput | SubscriptionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Subscriptions.
     */
    cursor?: SubscriptionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Subscriptions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Subscriptions.
     */
    skip?: number
    distinct?: SubscriptionScalarFieldEnum | SubscriptionScalarFieldEnum[]
  }

  /**
   * Subscription create
   */
  export type SubscriptionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionInclude<ExtArgs> | null
    /**
     * The data needed to create a Subscription.
     */
    data: XOR<SubscriptionCreateInput, SubscriptionUncheckedCreateInput>
  }

  /**
   * Subscription createMany
   */
  export type SubscriptionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Subscriptions.
     */
    data: SubscriptionCreateManyInput | SubscriptionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Subscription createManyAndReturn
   */
  export type SubscriptionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * The data used to create many Subscriptions.
     */
    data: SubscriptionCreateManyInput | SubscriptionCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Subscription update
   */
  export type SubscriptionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionInclude<ExtArgs> | null
    /**
     * The data needed to update a Subscription.
     */
    data: XOR<SubscriptionUpdateInput, SubscriptionUncheckedUpdateInput>
    /**
     * Choose, which Subscription to update.
     */
    where: SubscriptionWhereUniqueInput
  }

  /**
   * Subscription updateMany
   */
  export type SubscriptionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Subscriptions.
     */
    data: XOR<SubscriptionUpdateManyMutationInput, SubscriptionUncheckedUpdateManyInput>
    /**
     * Filter which Subscriptions to update
     */
    where?: SubscriptionWhereInput
    /**
     * Limit how many Subscriptions to update.
     */
    limit?: number
  }

  /**
   * Subscription updateManyAndReturn
   */
  export type SubscriptionUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * The data used to update Subscriptions.
     */
    data: XOR<SubscriptionUpdateManyMutationInput, SubscriptionUncheckedUpdateManyInput>
    /**
     * Filter which Subscriptions to update
     */
    where?: SubscriptionWhereInput
    /**
     * Limit how many Subscriptions to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Subscription upsert
   */
  export type SubscriptionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionInclude<ExtArgs> | null
    /**
     * The filter to search for the Subscription to update in case it exists.
     */
    where: SubscriptionWhereUniqueInput
    /**
     * In case the Subscription found by the `where` argument doesn't exist, create a new Subscription with this data.
     */
    create: XOR<SubscriptionCreateInput, SubscriptionUncheckedCreateInput>
    /**
     * In case the Subscription was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SubscriptionUpdateInput, SubscriptionUncheckedUpdateInput>
  }

  /**
   * Subscription delete
   */
  export type SubscriptionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionInclude<ExtArgs> | null
    /**
     * Filter which Subscription to delete.
     */
    where: SubscriptionWhereUniqueInput
  }

  /**
   * Subscription deleteMany
   */
  export type SubscriptionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Subscriptions to delete
     */
    where?: SubscriptionWhereInput
    /**
     * Limit how many Subscriptions to delete.
     */
    limit?: number
  }

  /**
   * Subscription without action
   */
  export type SubscriptionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subscription
     */
    select?: SubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Subscription
     */
    omit?: SubscriptionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SubscriptionInclude<ExtArgs> | null
  }


  /**
   * Model BillingEvent
   */

  export type AggregateBillingEvent = {
    _count: BillingEventCountAggregateOutputType | null
    _min: BillingEventMinAggregateOutputType | null
    _max: BillingEventMaxAggregateOutputType | null
  }

  export type BillingEventMinAggregateOutputType = {
    id: string | null
    shopId: string | null
    webhookDeliveryId: string | null
    topic: string | null
    shopifySubscriptionId: string | null
    plan: $Enums.PlanTier | null
    status: string | null
    eventOccurredAt: Date | null
    createdAt: Date | null
  }

  export type BillingEventMaxAggregateOutputType = {
    id: string | null
    shopId: string | null
    webhookDeliveryId: string | null
    topic: string | null
    shopifySubscriptionId: string | null
    plan: $Enums.PlanTier | null
    status: string | null
    eventOccurredAt: Date | null
    createdAt: Date | null
  }

  export type BillingEventCountAggregateOutputType = {
    id: number
    shopId: number
    webhookDeliveryId: number
    topic: number
    shopifySubscriptionId: number
    plan: number
    status: number
    eventOccurredAt: number
    payloadSummary: number
    createdAt: number
    _all: number
  }


  export type BillingEventMinAggregateInputType = {
    id?: true
    shopId?: true
    webhookDeliveryId?: true
    topic?: true
    shopifySubscriptionId?: true
    plan?: true
    status?: true
    eventOccurredAt?: true
    createdAt?: true
  }

  export type BillingEventMaxAggregateInputType = {
    id?: true
    shopId?: true
    webhookDeliveryId?: true
    topic?: true
    shopifySubscriptionId?: true
    plan?: true
    status?: true
    eventOccurredAt?: true
    createdAt?: true
  }

  export type BillingEventCountAggregateInputType = {
    id?: true
    shopId?: true
    webhookDeliveryId?: true
    topic?: true
    shopifySubscriptionId?: true
    plan?: true
    status?: true
    eventOccurredAt?: true
    payloadSummary?: true
    createdAt?: true
    _all?: true
  }

  export type BillingEventAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which BillingEvent to aggregate.
     */
    where?: BillingEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BillingEvents to fetch.
     */
    orderBy?: BillingEventOrderByWithRelationInput | BillingEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: BillingEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BillingEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BillingEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned BillingEvents
    **/
    _count?: true | BillingEventCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: BillingEventMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: BillingEventMaxAggregateInputType
  }

  export type GetBillingEventAggregateType<T extends BillingEventAggregateArgs> = {
        [P in keyof T & keyof AggregateBillingEvent]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateBillingEvent[P]>
      : GetScalarType<T[P], AggregateBillingEvent[P]>
  }




  export type BillingEventGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: BillingEventWhereInput
    orderBy?: BillingEventOrderByWithAggregationInput | BillingEventOrderByWithAggregationInput[]
    by: BillingEventScalarFieldEnum[] | BillingEventScalarFieldEnum
    having?: BillingEventScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: BillingEventCountAggregateInputType | true
    _min?: BillingEventMinAggregateInputType
    _max?: BillingEventMaxAggregateInputType
  }

  export type BillingEventGroupByOutputType = {
    id: string
    shopId: string
    webhookDeliveryId: string | null
    topic: string
    shopifySubscriptionId: string | null
    plan: $Enums.PlanTier | null
    status: string
    eventOccurredAt: Date | null
    payloadSummary: JsonValue | null
    createdAt: Date
    _count: BillingEventCountAggregateOutputType | null
    _min: BillingEventMinAggregateOutputType | null
    _max: BillingEventMaxAggregateOutputType | null
  }

  type GetBillingEventGroupByPayload<T extends BillingEventGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<BillingEventGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof BillingEventGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], BillingEventGroupByOutputType[P]>
            : GetScalarType<T[P], BillingEventGroupByOutputType[P]>
        }
      >
    >


  export type BillingEventSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    webhookDeliveryId?: boolean
    topic?: boolean
    shopifySubscriptionId?: boolean
    plan?: boolean
    status?: boolean
    eventOccurredAt?: boolean
    payloadSummary?: boolean
    createdAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["billingEvent"]>

  export type BillingEventSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    webhookDeliveryId?: boolean
    topic?: boolean
    shopifySubscriptionId?: boolean
    plan?: boolean
    status?: boolean
    eventOccurredAt?: boolean
    payloadSummary?: boolean
    createdAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["billingEvent"]>

  export type BillingEventSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    webhookDeliveryId?: boolean
    topic?: boolean
    shopifySubscriptionId?: boolean
    plan?: boolean
    status?: boolean
    eventOccurredAt?: boolean
    payloadSummary?: boolean
    createdAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["billingEvent"]>

  export type BillingEventSelectScalar = {
    id?: boolean
    shopId?: boolean
    webhookDeliveryId?: boolean
    topic?: boolean
    shopifySubscriptionId?: boolean
    plan?: boolean
    status?: boolean
    eventOccurredAt?: boolean
    payloadSummary?: boolean
    createdAt?: boolean
  }

  export type BillingEventOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shopId" | "webhookDeliveryId" | "topic" | "shopifySubscriptionId" | "plan" | "status" | "eventOccurredAt" | "payloadSummary" | "createdAt", ExtArgs["result"]["billingEvent"]>
  export type BillingEventInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type BillingEventIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type BillingEventIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }

  export type $BillingEventPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "BillingEvent"
    objects: {
      shop: Prisma.$ShopPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shopId: string
      webhookDeliveryId: string | null
      topic: string
      shopifySubscriptionId: string | null
      plan: $Enums.PlanTier | null
      status: string
      eventOccurredAt: Date | null
      payloadSummary: Prisma.JsonValue | null
      createdAt: Date
    }, ExtArgs["result"]["billingEvent"]>
    composites: {}
  }

  type BillingEventGetPayload<S extends boolean | null | undefined | BillingEventDefaultArgs> = $Result.GetResult<Prisma.$BillingEventPayload, S>

  type BillingEventCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<BillingEventFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: BillingEventCountAggregateInputType | true
    }

  export interface BillingEventDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['BillingEvent'], meta: { name: 'BillingEvent' } }
    /**
     * Find zero or one BillingEvent that matches the filter.
     * @param {BillingEventFindUniqueArgs} args - Arguments to find a BillingEvent
     * @example
     * // Get one BillingEvent
     * const billingEvent = await prisma.billingEvent.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends BillingEventFindUniqueArgs>(args: SelectSubset<T, BillingEventFindUniqueArgs<ExtArgs>>): Prisma__BillingEventClient<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one BillingEvent that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {BillingEventFindUniqueOrThrowArgs} args - Arguments to find a BillingEvent
     * @example
     * // Get one BillingEvent
     * const billingEvent = await prisma.billingEvent.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends BillingEventFindUniqueOrThrowArgs>(args: SelectSubset<T, BillingEventFindUniqueOrThrowArgs<ExtArgs>>): Prisma__BillingEventClient<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first BillingEvent that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BillingEventFindFirstArgs} args - Arguments to find a BillingEvent
     * @example
     * // Get one BillingEvent
     * const billingEvent = await prisma.billingEvent.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends BillingEventFindFirstArgs>(args?: SelectSubset<T, BillingEventFindFirstArgs<ExtArgs>>): Prisma__BillingEventClient<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first BillingEvent that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BillingEventFindFirstOrThrowArgs} args - Arguments to find a BillingEvent
     * @example
     * // Get one BillingEvent
     * const billingEvent = await prisma.billingEvent.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends BillingEventFindFirstOrThrowArgs>(args?: SelectSubset<T, BillingEventFindFirstOrThrowArgs<ExtArgs>>): Prisma__BillingEventClient<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more BillingEvents that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BillingEventFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all BillingEvents
     * const billingEvents = await prisma.billingEvent.findMany()
     * 
     * // Get first 10 BillingEvents
     * const billingEvents = await prisma.billingEvent.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const billingEventWithIdOnly = await prisma.billingEvent.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends BillingEventFindManyArgs>(args?: SelectSubset<T, BillingEventFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a BillingEvent.
     * @param {BillingEventCreateArgs} args - Arguments to create a BillingEvent.
     * @example
     * // Create one BillingEvent
     * const BillingEvent = await prisma.billingEvent.create({
     *   data: {
     *     // ... data to create a BillingEvent
     *   }
     * })
     * 
     */
    create<T extends BillingEventCreateArgs>(args: SelectSubset<T, BillingEventCreateArgs<ExtArgs>>): Prisma__BillingEventClient<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many BillingEvents.
     * @param {BillingEventCreateManyArgs} args - Arguments to create many BillingEvents.
     * @example
     * // Create many BillingEvents
     * const billingEvent = await prisma.billingEvent.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends BillingEventCreateManyArgs>(args?: SelectSubset<T, BillingEventCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many BillingEvents and returns the data saved in the database.
     * @param {BillingEventCreateManyAndReturnArgs} args - Arguments to create many BillingEvents.
     * @example
     * // Create many BillingEvents
     * const billingEvent = await prisma.billingEvent.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many BillingEvents and only return the `id`
     * const billingEventWithIdOnly = await prisma.billingEvent.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends BillingEventCreateManyAndReturnArgs>(args?: SelectSubset<T, BillingEventCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a BillingEvent.
     * @param {BillingEventDeleteArgs} args - Arguments to delete one BillingEvent.
     * @example
     * // Delete one BillingEvent
     * const BillingEvent = await prisma.billingEvent.delete({
     *   where: {
     *     // ... filter to delete one BillingEvent
     *   }
     * })
     * 
     */
    delete<T extends BillingEventDeleteArgs>(args: SelectSubset<T, BillingEventDeleteArgs<ExtArgs>>): Prisma__BillingEventClient<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one BillingEvent.
     * @param {BillingEventUpdateArgs} args - Arguments to update one BillingEvent.
     * @example
     * // Update one BillingEvent
     * const billingEvent = await prisma.billingEvent.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends BillingEventUpdateArgs>(args: SelectSubset<T, BillingEventUpdateArgs<ExtArgs>>): Prisma__BillingEventClient<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more BillingEvents.
     * @param {BillingEventDeleteManyArgs} args - Arguments to filter BillingEvents to delete.
     * @example
     * // Delete a few BillingEvents
     * const { count } = await prisma.billingEvent.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends BillingEventDeleteManyArgs>(args?: SelectSubset<T, BillingEventDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more BillingEvents.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BillingEventUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many BillingEvents
     * const billingEvent = await prisma.billingEvent.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends BillingEventUpdateManyArgs>(args: SelectSubset<T, BillingEventUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more BillingEvents and returns the data updated in the database.
     * @param {BillingEventUpdateManyAndReturnArgs} args - Arguments to update many BillingEvents.
     * @example
     * // Update many BillingEvents
     * const billingEvent = await prisma.billingEvent.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more BillingEvents and only return the `id`
     * const billingEventWithIdOnly = await prisma.billingEvent.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends BillingEventUpdateManyAndReturnArgs>(args: SelectSubset<T, BillingEventUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one BillingEvent.
     * @param {BillingEventUpsertArgs} args - Arguments to update or create a BillingEvent.
     * @example
     * // Update or create a BillingEvent
     * const billingEvent = await prisma.billingEvent.upsert({
     *   create: {
     *     // ... data to create a BillingEvent
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the BillingEvent we want to update
     *   }
     * })
     */
    upsert<T extends BillingEventUpsertArgs>(args: SelectSubset<T, BillingEventUpsertArgs<ExtArgs>>): Prisma__BillingEventClient<$Result.GetResult<Prisma.$BillingEventPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of BillingEvents.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BillingEventCountArgs} args - Arguments to filter BillingEvents to count.
     * @example
     * // Count the number of BillingEvents
     * const count = await prisma.billingEvent.count({
     *   where: {
     *     // ... the filter for the BillingEvents we want to count
     *   }
     * })
    **/
    count<T extends BillingEventCountArgs>(
      args?: Subset<T, BillingEventCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], BillingEventCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a BillingEvent.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BillingEventAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends BillingEventAggregateArgs>(args: Subset<T, BillingEventAggregateArgs>): Prisma.PrismaPromise<GetBillingEventAggregateType<T>>

    /**
     * Group by BillingEvent.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BillingEventGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends BillingEventGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: BillingEventGroupByArgs['orderBy'] }
        : { orderBy?: BillingEventGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, BillingEventGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetBillingEventGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the BillingEvent model
   */
  readonly fields: BillingEventFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for BillingEvent.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__BillingEventClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    shop<T extends ShopDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ShopDefaultArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the BillingEvent model
   */
  interface BillingEventFieldRefs {
    readonly id: FieldRef<"BillingEvent", 'String'>
    readonly shopId: FieldRef<"BillingEvent", 'String'>
    readonly webhookDeliveryId: FieldRef<"BillingEvent", 'String'>
    readonly topic: FieldRef<"BillingEvent", 'String'>
    readonly shopifySubscriptionId: FieldRef<"BillingEvent", 'String'>
    readonly plan: FieldRef<"BillingEvent", 'PlanTier'>
    readonly status: FieldRef<"BillingEvent", 'String'>
    readonly eventOccurredAt: FieldRef<"BillingEvent", 'DateTime'>
    readonly payloadSummary: FieldRef<"BillingEvent", 'Json'>
    readonly createdAt: FieldRef<"BillingEvent", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * BillingEvent findUnique
   */
  export type BillingEventFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventInclude<ExtArgs> | null
    /**
     * Filter, which BillingEvent to fetch.
     */
    where: BillingEventWhereUniqueInput
  }

  /**
   * BillingEvent findUniqueOrThrow
   */
  export type BillingEventFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventInclude<ExtArgs> | null
    /**
     * Filter, which BillingEvent to fetch.
     */
    where: BillingEventWhereUniqueInput
  }

  /**
   * BillingEvent findFirst
   */
  export type BillingEventFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventInclude<ExtArgs> | null
    /**
     * Filter, which BillingEvent to fetch.
     */
    where?: BillingEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BillingEvents to fetch.
     */
    orderBy?: BillingEventOrderByWithRelationInput | BillingEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for BillingEvents.
     */
    cursor?: BillingEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BillingEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BillingEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of BillingEvents.
     */
    distinct?: BillingEventScalarFieldEnum | BillingEventScalarFieldEnum[]
  }

  /**
   * BillingEvent findFirstOrThrow
   */
  export type BillingEventFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventInclude<ExtArgs> | null
    /**
     * Filter, which BillingEvent to fetch.
     */
    where?: BillingEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BillingEvents to fetch.
     */
    orderBy?: BillingEventOrderByWithRelationInput | BillingEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for BillingEvents.
     */
    cursor?: BillingEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BillingEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BillingEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of BillingEvents.
     */
    distinct?: BillingEventScalarFieldEnum | BillingEventScalarFieldEnum[]
  }

  /**
   * BillingEvent findMany
   */
  export type BillingEventFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventInclude<ExtArgs> | null
    /**
     * Filter, which BillingEvents to fetch.
     */
    where?: BillingEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BillingEvents to fetch.
     */
    orderBy?: BillingEventOrderByWithRelationInput | BillingEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing BillingEvents.
     */
    cursor?: BillingEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BillingEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BillingEvents.
     */
    skip?: number
    distinct?: BillingEventScalarFieldEnum | BillingEventScalarFieldEnum[]
  }

  /**
   * BillingEvent create
   */
  export type BillingEventCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventInclude<ExtArgs> | null
    /**
     * The data needed to create a BillingEvent.
     */
    data: XOR<BillingEventCreateInput, BillingEventUncheckedCreateInput>
  }

  /**
   * BillingEvent createMany
   */
  export type BillingEventCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many BillingEvents.
     */
    data: BillingEventCreateManyInput | BillingEventCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * BillingEvent createManyAndReturn
   */
  export type BillingEventCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * The data used to create many BillingEvents.
     */
    data: BillingEventCreateManyInput | BillingEventCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * BillingEvent update
   */
  export type BillingEventUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventInclude<ExtArgs> | null
    /**
     * The data needed to update a BillingEvent.
     */
    data: XOR<BillingEventUpdateInput, BillingEventUncheckedUpdateInput>
    /**
     * Choose, which BillingEvent to update.
     */
    where: BillingEventWhereUniqueInput
  }

  /**
   * BillingEvent updateMany
   */
  export type BillingEventUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update BillingEvents.
     */
    data: XOR<BillingEventUpdateManyMutationInput, BillingEventUncheckedUpdateManyInput>
    /**
     * Filter which BillingEvents to update
     */
    where?: BillingEventWhereInput
    /**
     * Limit how many BillingEvents to update.
     */
    limit?: number
  }

  /**
   * BillingEvent updateManyAndReturn
   */
  export type BillingEventUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * The data used to update BillingEvents.
     */
    data: XOR<BillingEventUpdateManyMutationInput, BillingEventUncheckedUpdateManyInput>
    /**
     * Filter which BillingEvents to update
     */
    where?: BillingEventWhereInput
    /**
     * Limit how many BillingEvents to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * BillingEvent upsert
   */
  export type BillingEventUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventInclude<ExtArgs> | null
    /**
     * The filter to search for the BillingEvent to update in case it exists.
     */
    where: BillingEventWhereUniqueInput
    /**
     * In case the BillingEvent found by the `where` argument doesn't exist, create a new BillingEvent with this data.
     */
    create: XOR<BillingEventCreateInput, BillingEventUncheckedCreateInput>
    /**
     * In case the BillingEvent was found with the provided `where` argument, update it with this data.
     */
    update: XOR<BillingEventUpdateInput, BillingEventUncheckedUpdateInput>
  }

  /**
   * BillingEvent delete
   */
  export type BillingEventDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventInclude<ExtArgs> | null
    /**
     * Filter which BillingEvent to delete.
     */
    where: BillingEventWhereUniqueInput
  }

  /**
   * BillingEvent deleteMany
   */
  export type BillingEventDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which BillingEvents to delete
     */
    where?: BillingEventWhereInput
    /**
     * Limit how many BillingEvents to delete.
     */
    limit?: number
  }

  /**
   * BillingEvent without action
   */
  export type BillingEventDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BillingEvent
     */
    select?: BillingEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BillingEvent
     */
    omit?: BillingEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BillingEventInclude<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const SessionScalarFieldEnum: {
    id: 'id',
    shop: 'shop',
    state: 'state',
    isOnline: 'isOnline',
    scope: 'scope',
    expires: 'expires',
    accessToken: 'accessToken',
    firstName: 'firstName',
    lastName: 'lastName',
    email: 'email',
    accountOwner: 'accountOwner',
    locale: 'locale',
    collaborator: 'collaborator',
    emailVerified: 'emailVerified',
    refreshToken: 'refreshToken',
    refreshTokenExpires: 'refreshTokenExpires',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
    userId: 'userId'
  };

  export type SessionScalarFieldEnum = (typeof SessionScalarFieldEnum)[keyof typeof SessionScalarFieldEnum]


  export const ShopScalarFieldEnum: {
    id: 'id',
    shopifyDomain: 'shopifyDomain',
    shopifyShopId: 'shopifyShopId',
    name: 'name',
    email: 'email',
    currencyCode: 'currencyCode',
    timezone: 'timezone',
    installed: 'installed',
    installedAt: 'installedAt',
    uninstalledAt: 'uninstalledAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ShopScalarFieldEnum = (typeof ShopScalarFieldEnum)[keyof typeof ShopScalarFieldEnum]


  export const ProductScalarFieldEnum: {
    id: 'id',
    shopId: 'shopId',
    shopifyProductId: 'shopifyProductId',
    title: 'title',
    handle: 'handle',
    status: 'status',
    vendor: 'vendor',
    productType: 'productType',
    lastSyncedAt: 'lastSyncedAt',
    imageCount: 'imageCount',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ProductScalarFieldEnum = (typeof ProductScalarFieldEnum)[keyof typeof ProductScalarFieldEnum]


  export const ImageScalarFieldEnum: {
    id: 'id',
    shopId: 'shopId',
    productId: 'productId',
    shopifyImageId: 'shopifyImageId',
    shopifyMediaId: 'shopifyMediaId',
    originalUrl: 'originalUrl',
    originalFileName: 'originalFileName',
    originalFormat: 'originalFormat',
    originalWidth: 'originalWidth',
    originalHeight: 'originalHeight',
    originalSizeBytes: 'originalSizeBytes',
    optimizedUrl: 'optimizedUrl',
    optimizedFileName: 'optimizedFileName',
    optimizedFormat: 'optimizedFormat',
    optimizedWidth: 'optimizedWidth',
    optimizedHeight: 'optimizedHeight',
    optimizedSizeBytes: 'optimizedSizeBytes',
    compressionPercent: 'compressionPercent',
    savedBytes: 'savedBytes',
    status: 'status',
    optimizedAt: 'optimizedAt',
    lastError: 'lastError',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ImageScalarFieldEnum = (typeof ImageScalarFieldEnum)[keyof typeof ImageScalarFieldEnum]


  export const OptimizationJobScalarFieldEnum: {
    id: 'id',
    shopId: 'shopId',
    productId: 'productId',
    imageId: 'imageId',
    status: 'status',
    targetFormat: 'targetFormat',
    quality: 'quality',
    startedAt: 'startedAt',
    completedAt: 'completedAt',
    originalSizeBytes: 'originalSizeBytes',
    optimizedSizeBytes: 'optimizedSizeBytes',
    savedBytes: 'savedBytes',
    compressionPercent: 'compressionPercent',
    errorMessage: 'errorMessage',
    retryCount: 'retryCount',
    workerId: 'workerId',
    leaseToken: 'leaseToken',
    leaseExpiresAt: 'leaseExpiresAt',
    heartbeatAt: 'heartbeatAt',
    nextRunAt: 'nextRunAt',
    maxRetries: 'maxRetries',
    lastErrorAt: 'lastErrorAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type OptimizationJobScalarFieldEnum = (typeof OptimizationJobScalarFieldEnum)[keyof typeof OptimizationJobScalarFieldEnum]


  export const ShopSettingsScalarFieldEnum: {
    id: 'id',
    shopId: 'shopId',
    autoOptimize: 'autoOptimize',
    enableWebP: 'enableWebP',
    enableAvif: 'enableAvif',
    compressionQuality: 'compressionQuality',
    enableResize: 'enableResize',
    maxWidth: 'maxWidth',
    maxHeight: 'maxHeight',
    enableAiAltText: 'enableAiAltText',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ShopSettingsScalarFieldEnum = (typeof ShopSettingsScalarFieldEnum)[keyof typeof ShopSettingsScalarFieldEnum]


  export const ImageOptimizationScalarFieldEnum: {
    id: 'id',
    shop: 'shop',
    fileId: 'fileId',
    originalFileName: 'originalFileName',
    optimizedFileName: 'optimizedFileName',
    originalUrl: 'originalUrl',
    optimizedUrl: 'optimizedUrl',
    originalSize: 'originalSize',
    optimizedSize: 'optimizedSize',
    savedBytes: 'savedBytes',
    savedPercentage: 'savedPercentage',
    originalFormat: 'originalFormat',
    optimizedFormat: 'optimizedFormat',
    originalWidth: 'originalWidth',
    originalHeight: 'originalHeight',
    optimizedWidth: 'optimizedWidth',
    optimizedHeight: 'optimizedHeight',
    status: 'status',
    errorMessage: 'errorMessage',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ImageOptimizationScalarFieldEnum = (typeof ImageOptimizationScalarFieldEnum)[keyof typeof ImageOptimizationScalarFieldEnum]


  export const OptimizationSettingsScalarFieldEnum: {
    id: 'id',
    shop: 'shop',
    outputFormat: 'outputFormat',
    compressionQuality: 'compressionQuality',
    preserveDimensions: 'preserveDimensions',
    skipLargerFiles: 'skipLargerFiles',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type OptimizationSettingsScalarFieldEnum = (typeof OptimizationSettingsScalarFieldEnum)[keyof typeof OptimizationSettingsScalarFieldEnum]


  export const ImageAltTextHistoryScalarFieldEnum: {
    id: 'id',
    shop: 'shop',
    fileId: 'fileId',
    previousAltText: 'previousAltText',
    newAltText: 'newAltText',
    source: 'source',
    createdAt: 'createdAt'
  };

  export type ImageAltTextHistoryScalarFieldEnum = (typeof ImageAltTextHistoryScalarFieldEnum)[keyof typeof ImageAltTextHistoryScalarFieldEnum]


  export const SubscriptionScalarFieldEnum: {
    id: 'id',
    shopId: 'shopId',
    shopifySubscriptionId: 'shopifySubscriptionId',
    plan: 'plan',
    status: 'status',
    billingInterval: 'billingInterval',
    price: 'price',
    currency: 'currency',
    currentPeriodEnd: 'currentPeriodEnd',
    activatedAt: 'activatedAt',
    cancelledAt: 'cancelledAt',
    pendingPlan: 'pendingPlan',
    pendingShopifySubscriptionId: 'pendingShopifySubscriptionId',
    shopifyEventUpdatedAt: 'shopifyEventUpdatedAt',
    lastSyncedAt: 'lastSyncedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type SubscriptionScalarFieldEnum = (typeof SubscriptionScalarFieldEnum)[keyof typeof SubscriptionScalarFieldEnum]


  export const BillingEventScalarFieldEnum: {
    id: 'id',
    shopId: 'shopId',
    webhookDeliveryId: 'webhookDeliveryId',
    topic: 'topic',
    shopifySubscriptionId: 'shopifySubscriptionId',
    plan: 'plan',
    status: 'status',
    eventOccurredAt: 'eventOccurredAt',
    payloadSummary: 'payloadSummary',
    createdAt: 'createdAt'
  };

  export type BillingEventScalarFieldEnum = (typeof BillingEventScalarFieldEnum)[keyof typeof BillingEventScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const NullableJsonNullValueInput: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull
  };

  export type NullableJsonNullValueInput = (typeof NullableJsonNullValueInput)[keyof typeof NullableJsonNullValueInput]


  export const QueryMode: {
    default: 'default',
    insensitive: 'insensitive'
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  export const JsonNullValueFilter: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull,
    AnyNull: typeof AnyNull
  };

  export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter]


  /**
   * Field references
   */


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'String[]'
   */
  export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'BigInt'
   */
  export type BigIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'BigInt'>
    


  /**
   * Reference to a field of type 'BigInt[]'
   */
  export type ListBigIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'BigInt[]'>
    


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    


  /**
   * Reference to a field of type 'ImageStatus'
   */
  export type EnumImageStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ImageStatus'>
    


  /**
   * Reference to a field of type 'ImageStatus[]'
   */
  export type ListEnumImageStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ImageStatus[]'>
    


  /**
   * Reference to a field of type 'JobStatus'
   */
  export type EnumJobStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'JobStatus'>
    


  /**
   * Reference to a field of type 'JobStatus[]'
   */
  export type ListEnumJobStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'JobStatus[]'>
    


  /**
   * Reference to a field of type 'OptimizationRecordStatus'
   */
  export type EnumOptimizationRecordStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'OptimizationRecordStatus'>
    


  /**
   * Reference to a field of type 'OptimizationRecordStatus[]'
   */
  export type ListEnumOptimizationRecordStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'OptimizationRecordStatus[]'>
    


  /**
   * Reference to a field of type 'PlanTier'
   */
  export type EnumPlanTierFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'PlanTier'>
    


  /**
   * Reference to a field of type 'PlanTier[]'
   */
  export type ListEnumPlanTierFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'PlanTier[]'>
    


  /**
   * Reference to a field of type 'SubscriptionStatus'
   */
  export type EnumSubscriptionStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'SubscriptionStatus'>
    


  /**
   * Reference to a field of type 'SubscriptionStatus[]'
   */
  export type ListEnumSubscriptionStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'SubscriptionStatus[]'>
    


  /**
   * Reference to a field of type 'Json'
   */
  export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Json'>
    


  /**
   * Reference to a field of type 'QueryMode'
   */
  export type EnumQueryModeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'QueryMode'>
    
  /**
   * Deep Input Types
   */


  export type SessionWhereInput = {
    AND?: SessionWhereInput | SessionWhereInput[]
    OR?: SessionWhereInput[]
    NOT?: SessionWhereInput | SessionWhereInput[]
    id?: StringFilter<"Session"> | string
    shop?: StringFilter<"Session"> | string
    state?: StringFilter<"Session"> | string
    isOnline?: BoolFilter<"Session"> | boolean
    scope?: StringNullableFilter<"Session"> | string | null
    expires?: DateTimeNullableFilter<"Session"> | Date | string | null
    accessToken?: StringFilter<"Session"> | string
    firstName?: StringNullableFilter<"Session"> | string | null
    lastName?: StringNullableFilter<"Session"> | string | null
    email?: StringNullableFilter<"Session"> | string | null
    accountOwner?: BoolFilter<"Session"> | boolean
    locale?: StringNullableFilter<"Session"> | string | null
    collaborator?: BoolNullableFilter<"Session"> | boolean | null
    emailVerified?: BoolNullableFilter<"Session"> | boolean | null
    refreshToken?: StringNullableFilter<"Session"> | string | null
    refreshTokenExpires?: DateTimeNullableFilter<"Session"> | Date | string | null
    createdAt?: DateTimeFilter<"Session"> | Date | string
    updatedAt?: DateTimeFilter<"Session"> | Date | string
    userId?: BigIntNullableFilter<"Session"> | bigint | number | null
  }

  export type SessionOrderByWithRelationInput = {
    id?: SortOrder
    shop?: SortOrder
    state?: SortOrder
    isOnline?: SortOrder
    scope?: SortOrderInput | SortOrder
    expires?: SortOrderInput | SortOrder
    accessToken?: SortOrder
    firstName?: SortOrderInput | SortOrder
    lastName?: SortOrderInput | SortOrder
    email?: SortOrderInput | SortOrder
    accountOwner?: SortOrder
    locale?: SortOrderInput | SortOrder
    collaborator?: SortOrderInput | SortOrder
    emailVerified?: SortOrderInput | SortOrder
    refreshToken?: SortOrderInput | SortOrder
    refreshTokenExpires?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    userId?: SortOrderInput | SortOrder
  }

  export type SessionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: SessionWhereInput | SessionWhereInput[]
    OR?: SessionWhereInput[]
    NOT?: SessionWhereInput | SessionWhereInput[]
    shop?: StringFilter<"Session"> | string
    state?: StringFilter<"Session"> | string
    isOnline?: BoolFilter<"Session"> | boolean
    scope?: StringNullableFilter<"Session"> | string | null
    expires?: DateTimeNullableFilter<"Session"> | Date | string | null
    accessToken?: StringFilter<"Session"> | string
    firstName?: StringNullableFilter<"Session"> | string | null
    lastName?: StringNullableFilter<"Session"> | string | null
    email?: StringNullableFilter<"Session"> | string | null
    accountOwner?: BoolFilter<"Session"> | boolean
    locale?: StringNullableFilter<"Session"> | string | null
    collaborator?: BoolNullableFilter<"Session"> | boolean | null
    emailVerified?: BoolNullableFilter<"Session"> | boolean | null
    refreshToken?: StringNullableFilter<"Session"> | string | null
    refreshTokenExpires?: DateTimeNullableFilter<"Session"> | Date | string | null
    createdAt?: DateTimeFilter<"Session"> | Date | string
    updatedAt?: DateTimeFilter<"Session"> | Date | string
    userId?: BigIntNullableFilter<"Session"> | bigint | number | null
  }, "id">

  export type SessionOrderByWithAggregationInput = {
    id?: SortOrder
    shop?: SortOrder
    state?: SortOrder
    isOnline?: SortOrder
    scope?: SortOrderInput | SortOrder
    expires?: SortOrderInput | SortOrder
    accessToken?: SortOrder
    firstName?: SortOrderInput | SortOrder
    lastName?: SortOrderInput | SortOrder
    email?: SortOrderInput | SortOrder
    accountOwner?: SortOrder
    locale?: SortOrderInput | SortOrder
    collaborator?: SortOrderInput | SortOrder
    emailVerified?: SortOrderInput | SortOrder
    refreshToken?: SortOrderInput | SortOrder
    refreshTokenExpires?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    userId?: SortOrderInput | SortOrder
    _count?: SessionCountOrderByAggregateInput
    _avg?: SessionAvgOrderByAggregateInput
    _max?: SessionMaxOrderByAggregateInput
    _min?: SessionMinOrderByAggregateInput
    _sum?: SessionSumOrderByAggregateInput
  }

  export type SessionScalarWhereWithAggregatesInput = {
    AND?: SessionScalarWhereWithAggregatesInput | SessionScalarWhereWithAggregatesInput[]
    OR?: SessionScalarWhereWithAggregatesInput[]
    NOT?: SessionScalarWhereWithAggregatesInput | SessionScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Session"> | string
    shop?: StringWithAggregatesFilter<"Session"> | string
    state?: StringWithAggregatesFilter<"Session"> | string
    isOnline?: BoolWithAggregatesFilter<"Session"> | boolean
    scope?: StringNullableWithAggregatesFilter<"Session"> | string | null
    expires?: DateTimeNullableWithAggregatesFilter<"Session"> | Date | string | null
    accessToken?: StringWithAggregatesFilter<"Session"> | string
    firstName?: StringNullableWithAggregatesFilter<"Session"> | string | null
    lastName?: StringNullableWithAggregatesFilter<"Session"> | string | null
    email?: StringNullableWithAggregatesFilter<"Session"> | string | null
    accountOwner?: BoolWithAggregatesFilter<"Session"> | boolean
    locale?: StringNullableWithAggregatesFilter<"Session"> | string | null
    collaborator?: BoolNullableWithAggregatesFilter<"Session"> | boolean | null
    emailVerified?: BoolNullableWithAggregatesFilter<"Session"> | boolean | null
    refreshToken?: StringNullableWithAggregatesFilter<"Session"> | string | null
    refreshTokenExpires?: DateTimeNullableWithAggregatesFilter<"Session"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"Session"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"Session"> | Date | string
    userId?: BigIntNullableWithAggregatesFilter<"Session"> | bigint | number | null
  }

  export type ShopWhereInput = {
    AND?: ShopWhereInput | ShopWhereInput[]
    OR?: ShopWhereInput[]
    NOT?: ShopWhereInput | ShopWhereInput[]
    id?: StringFilter<"Shop"> | string
    shopifyDomain?: StringFilter<"Shop"> | string
    shopifyShopId?: StringNullableFilter<"Shop"> | string | null
    name?: StringNullableFilter<"Shop"> | string | null
    email?: StringNullableFilter<"Shop"> | string | null
    currencyCode?: StringNullableFilter<"Shop"> | string | null
    timezone?: StringNullableFilter<"Shop"> | string | null
    installed?: BoolFilter<"Shop"> | boolean
    installedAt?: DateTimeFilter<"Shop"> | Date | string
    uninstalledAt?: DateTimeNullableFilter<"Shop"> | Date | string | null
    createdAt?: DateTimeFilter<"Shop"> | Date | string
    updatedAt?: DateTimeFilter<"Shop"> | Date | string
    images?: ImageListRelationFilter
    optimizationJobs?: OptimizationJobListRelationFilter
    products?: ProductListRelationFilter
    settings?: XOR<ShopSettingsNullableScalarRelationFilter, ShopSettingsWhereInput> | null
    subscription?: XOR<SubscriptionNullableScalarRelationFilter, SubscriptionWhereInput> | null
    billingEvents?: BillingEventListRelationFilter
  }

  export type ShopOrderByWithRelationInput = {
    id?: SortOrder
    shopifyDomain?: SortOrder
    shopifyShopId?: SortOrderInput | SortOrder
    name?: SortOrderInput | SortOrder
    email?: SortOrderInput | SortOrder
    currencyCode?: SortOrderInput | SortOrder
    timezone?: SortOrderInput | SortOrder
    installed?: SortOrder
    installedAt?: SortOrder
    uninstalledAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    images?: ImageOrderByRelationAggregateInput
    optimizationJobs?: OptimizationJobOrderByRelationAggregateInput
    products?: ProductOrderByRelationAggregateInput
    settings?: ShopSettingsOrderByWithRelationInput
    subscription?: SubscriptionOrderByWithRelationInput
    billingEvents?: BillingEventOrderByRelationAggregateInput
  }

  export type ShopWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    shopifyDomain?: string
    shopifyShopId?: string
    AND?: ShopWhereInput | ShopWhereInput[]
    OR?: ShopWhereInput[]
    NOT?: ShopWhereInput | ShopWhereInput[]
    name?: StringNullableFilter<"Shop"> | string | null
    email?: StringNullableFilter<"Shop"> | string | null
    currencyCode?: StringNullableFilter<"Shop"> | string | null
    timezone?: StringNullableFilter<"Shop"> | string | null
    installed?: BoolFilter<"Shop"> | boolean
    installedAt?: DateTimeFilter<"Shop"> | Date | string
    uninstalledAt?: DateTimeNullableFilter<"Shop"> | Date | string | null
    createdAt?: DateTimeFilter<"Shop"> | Date | string
    updatedAt?: DateTimeFilter<"Shop"> | Date | string
    images?: ImageListRelationFilter
    optimizationJobs?: OptimizationJobListRelationFilter
    products?: ProductListRelationFilter
    settings?: XOR<ShopSettingsNullableScalarRelationFilter, ShopSettingsWhereInput> | null
    subscription?: XOR<SubscriptionNullableScalarRelationFilter, SubscriptionWhereInput> | null
    billingEvents?: BillingEventListRelationFilter
  }, "id" | "shopifyDomain" | "shopifyShopId">

  export type ShopOrderByWithAggregationInput = {
    id?: SortOrder
    shopifyDomain?: SortOrder
    shopifyShopId?: SortOrderInput | SortOrder
    name?: SortOrderInput | SortOrder
    email?: SortOrderInput | SortOrder
    currencyCode?: SortOrderInput | SortOrder
    timezone?: SortOrderInput | SortOrder
    installed?: SortOrder
    installedAt?: SortOrder
    uninstalledAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ShopCountOrderByAggregateInput
    _max?: ShopMaxOrderByAggregateInput
    _min?: ShopMinOrderByAggregateInput
  }

  export type ShopScalarWhereWithAggregatesInput = {
    AND?: ShopScalarWhereWithAggregatesInput | ShopScalarWhereWithAggregatesInput[]
    OR?: ShopScalarWhereWithAggregatesInput[]
    NOT?: ShopScalarWhereWithAggregatesInput | ShopScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Shop"> | string
    shopifyDomain?: StringWithAggregatesFilter<"Shop"> | string
    shopifyShopId?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    name?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    email?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    currencyCode?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    timezone?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    installed?: BoolWithAggregatesFilter<"Shop"> | boolean
    installedAt?: DateTimeWithAggregatesFilter<"Shop"> | Date | string
    uninstalledAt?: DateTimeNullableWithAggregatesFilter<"Shop"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"Shop"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"Shop"> | Date | string
  }

  export type ProductWhereInput = {
    AND?: ProductWhereInput | ProductWhereInput[]
    OR?: ProductWhereInput[]
    NOT?: ProductWhereInput | ProductWhereInput[]
    id?: StringFilter<"Product"> | string
    shopId?: StringFilter<"Product"> | string
    shopifyProductId?: StringFilter<"Product"> | string
    title?: StringFilter<"Product"> | string
    handle?: StringNullableFilter<"Product"> | string | null
    status?: StringNullableFilter<"Product"> | string | null
    vendor?: StringNullableFilter<"Product"> | string | null
    productType?: StringNullableFilter<"Product"> | string | null
    lastSyncedAt?: DateTimeNullableFilter<"Product"> | Date | string | null
    imageCount?: IntFilter<"Product"> | number
    createdAt?: DateTimeFilter<"Product"> | Date | string
    updatedAt?: DateTimeFilter<"Product"> | Date | string
    images?: ImageListRelationFilter
    optimizationJobs?: OptimizationJobListRelationFilter
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }

  export type ProductOrderByWithRelationInput = {
    id?: SortOrder
    shopId?: SortOrder
    shopifyProductId?: SortOrder
    title?: SortOrder
    handle?: SortOrderInput | SortOrder
    status?: SortOrderInput | SortOrder
    vendor?: SortOrderInput | SortOrder
    productType?: SortOrderInput | SortOrder
    lastSyncedAt?: SortOrderInput | SortOrder
    imageCount?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    images?: ImageOrderByRelationAggregateInput
    optimizationJobs?: OptimizationJobOrderByRelationAggregateInput
    shop?: ShopOrderByWithRelationInput
  }

  export type ProductWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    shopId_shopifyProductId?: ProductShopIdShopifyProductIdCompoundUniqueInput
    AND?: ProductWhereInput | ProductWhereInput[]
    OR?: ProductWhereInput[]
    NOT?: ProductWhereInput | ProductWhereInput[]
    shopId?: StringFilter<"Product"> | string
    shopifyProductId?: StringFilter<"Product"> | string
    title?: StringFilter<"Product"> | string
    handle?: StringNullableFilter<"Product"> | string | null
    status?: StringNullableFilter<"Product"> | string | null
    vendor?: StringNullableFilter<"Product"> | string | null
    productType?: StringNullableFilter<"Product"> | string | null
    lastSyncedAt?: DateTimeNullableFilter<"Product"> | Date | string | null
    imageCount?: IntFilter<"Product"> | number
    createdAt?: DateTimeFilter<"Product"> | Date | string
    updatedAt?: DateTimeFilter<"Product"> | Date | string
    images?: ImageListRelationFilter
    optimizationJobs?: OptimizationJobListRelationFilter
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }, "id" | "shopId_shopifyProductId">

  export type ProductOrderByWithAggregationInput = {
    id?: SortOrder
    shopId?: SortOrder
    shopifyProductId?: SortOrder
    title?: SortOrder
    handle?: SortOrderInput | SortOrder
    status?: SortOrderInput | SortOrder
    vendor?: SortOrderInput | SortOrder
    productType?: SortOrderInput | SortOrder
    lastSyncedAt?: SortOrderInput | SortOrder
    imageCount?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ProductCountOrderByAggregateInput
    _avg?: ProductAvgOrderByAggregateInput
    _max?: ProductMaxOrderByAggregateInput
    _min?: ProductMinOrderByAggregateInput
    _sum?: ProductSumOrderByAggregateInput
  }

  export type ProductScalarWhereWithAggregatesInput = {
    AND?: ProductScalarWhereWithAggregatesInput | ProductScalarWhereWithAggregatesInput[]
    OR?: ProductScalarWhereWithAggregatesInput[]
    NOT?: ProductScalarWhereWithAggregatesInput | ProductScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Product"> | string
    shopId?: StringWithAggregatesFilter<"Product"> | string
    shopifyProductId?: StringWithAggregatesFilter<"Product"> | string
    title?: StringWithAggregatesFilter<"Product"> | string
    handle?: StringNullableWithAggregatesFilter<"Product"> | string | null
    status?: StringNullableWithAggregatesFilter<"Product"> | string | null
    vendor?: StringNullableWithAggregatesFilter<"Product"> | string | null
    productType?: StringNullableWithAggregatesFilter<"Product"> | string | null
    lastSyncedAt?: DateTimeNullableWithAggregatesFilter<"Product"> | Date | string | null
    imageCount?: IntWithAggregatesFilter<"Product"> | number
    createdAt?: DateTimeWithAggregatesFilter<"Product"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"Product"> | Date | string
  }

  export type ImageWhereInput = {
    AND?: ImageWhereInput | ImageWhereInput[]
    OR?: ImageWhereInput[]
    NOT?: ImageWhereInput | ImageWhereInput[]
    id?: StringFilter<"Image"> | string
    shopId?: StringFilter<"Image"> | string
    productId?: StringFilter<"Image"> | string
    shopifyImageId?: StringFilter<"Image"> | string
    shopifyMediaId?: StringNullableFilter<"Image"> | string | null
    originalUrl?: StringFilter<"Image"> | string
    originalFileName?: StringNullableFilter<"Image"> | string | null
    originalFormat?: StringNullableFilter<"Image"> | string | null
    originalWidth?: IntNullableFilter<"Image"> | number | null
    originalHeight?: IntNullableFilter<"Image"> | number | null
    originalSizeBytes?: IntNullableFilter<"Image"> | number | null
    optimizedUrl?: StringNullableFilter<"Image"> | string | null
    optimizedFileName?: StringNullableFilter<"Image"> | string | null
    optimizedFormat?: StringNullableFilter<"Image"> | string | null
    optimizedWidth?: IntNullableFilter<"Image"> | number | null
    optimizedHeight?: IntNullableFilter<"Image"> | number | null
    optimizedSizeBytes?: IntNullableFilter<"Image"> | number | null
    compressionPercent?: FloatNullableFilter<"Image"> | number | null
    savedBytes?: IntNullableFilter<"Image"> | number | null
    status?: EnumImageStatusFilter<"Image"> | $Enums.ImageStatus
    optimizedAt?: DateTimeNullableFilter<"Image"> | Date | string | null
    lastError?: StringNullableFilter<"Image"> | string | null
    createdAt?: DateTimeFilter<"Image"> | Date | string
    updatedAt?: DateTimeFilter<"Image"> | Date | string
    product?: XOR<ProductScalarRelationFilter, ProductWhereInput>
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
    optimizationJobs?: OptimizationJobListRelationFilter
  }

  export type ImageOrderByWithRelationInput = {
    id?: SortOrder
    shopId?: SortOrder
    productId?: SortOrder
    shopifyImageId?: SortOrder
    shopifyMediaId?: SortOrderInput | SortOrder
    originalUrl?: SortOrder
    originalFileName?: SortOrderInput | SortOrder
    originalFormat?: SortOrderInput | SortOrder
    originalWidth?: SortOrderInput | SortOrder
    originalHeight?: SortOrderInput | SortOrder
    originalSizeBytes?: SortOrderInput | SortOrder
    optimizedUrl?: SortOrderInput | SortOrder
    optimizedFileName?: SortOrderInput | SortOrder
    optimizedFormat?: SortOrderInput | SortOrder
    optimizedWidth?: SortOrderInput | SortOrder
    optimizedHeight?: SortOrderInput | SortOrder
    optimizedSizeBytes?: SortOrderInput | SortOrder
    compressionPercent?: SortOrderInput | SortOrder
    savedBytes?: SortOrderInput | SortOrder
    status?: SortOrder
    optimizedAt?: SortOrderInput | SortOrder
    lastError?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    product?: ProductOrderByWithRelationInput
    shop?: ShopOrderByWithRelationInput
    optimizationJobs?: OptimizationJobOrderByRelationAggregateInput
  }

  export type ImageWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    shopId_shopifyImageId?: ImageShopIdShopifyImageIdCompoundUniqueInput
    AND?: ImageWhereInput | ImageWhereInput[]
    OR?: ImageWhereInput[]
    NOT?: ImageWhereInput | ImageWhereInput[]
    shopId?: StringFilter<"Image"> | string
    productId?: StringFilter<"Image"> | string
    shopifyImageId?: StringFilter<"Image"> | string
    shopifyMediaId?: StringNullableFilter<"Image"> | string | null
    originalUrl?: StringFilter<"Image"> | string
    originalFileName?: StringNullableFilter<"Image"> | string | null
    originalFormat?: StringNullableFilter<"Image"> | string | null
    originalWidth?: IntNullableFilter<"Image"> | number | null
    originalHeight?: IntNullableFilter<"Image"> | number | null
    originalSizeBytes?: IntNullableFilter<"Image"> | number | null
    optimizedUrl?: StringNullableFilter<"Image"> | string | null
    optimizedFileName?: StringNullableFilter<"Image"> | string | null
    optimizedFormat?: StringNullableFilter<"Image"> | string | null
    optimizedWidth?: IntNullableFilter<"Image"> | number | null
    optimizedHeight?: IntNullableFilter<"Image"> | number | null
    optimizedSizeBytes?: IntNullableFilter<"Image"> | number | null
    compressionPercent?: FloatNullableFilter<"Image"> | number | null
    savedBytes?: IntNullableFilter<"Image"> | number | null
    status?: EnumImageStatusFilter<"Image"> | $Enums.ImageStatus
    optimizedAt?: DateTimeNullableFilter<"Image"> | Date | string | null
    lastError?: StringNullableFilter<"Image"> | string | null
    createdAt?: DateTimeFilter<"Image"> | Date | string
    updatedAt?: DateTimeFilter<"Image"> | Date | string
    product?: XOR<ProductScalarRelationFilter, ProductWhereInput>
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
    optimizationJobs?: OptimizationJobListRelationFilter
  }, "id" | "shopId_shopifyImageId">

  export type ImageOrderByWithAggregationInput = {
    id?: SortOrder
    shopId?: SortOrder
    productId?: SortOrder
    shopifyImageId?: SortOrder
    shopifyMediaId?: SortOrderInput | SortOrder
    originalUrl?: SortOrder
    originalFileName?: SortOrderInput | SortOrder
    originalFormat?: SortOrderInput | SortOrder
    originalWidth?: SortOrderInput | SortOrder
    originalHeight?: SortOrderInput | SortOrder
    originalSizeBytes?: SortOrderInput | SortOrder
    optimizedUrl?: SortOrderInput | SortOrder
    optimizedFileName?: SortOrderInput | SortOrder
    optimizedFormat?: SortOrderInput | SortOrder
    optimizedWidth?: SortOrderInput | SortOrder
    optimizedHeight?: SortOrderInput | SortOrder
    optimizedSizeBytes?: SortOrderInput | SortOrder
    compressionPercent?: SortOrderInput | SortOrder
    savedBytes?: SortOrderInput | SortOrder
    status?: SortOrder
    optimizedAt?: SortOrderInput | SortOrder
    lastError?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ImageCountOrderByAggregateInput
    _avg?: ImageAvgOrderByAggregateInput
    _max?: ImageMaxOrderByAggregateInput
    _min?: ImageMinOrderByAggregateInput
    _sum?: ImageSumOrderByAggregateInput
  }

  export type ImageScalarWhereWithAggregatesInput = {
    AND?: ImageScalarWhereWithAggregatesInput | ImageScalarWhereWithAggregatesInput[]
    OR?: ImageScalarWhereWithAggregatesInput[]
    NOT?: ImageScalarWhereWithAggregatesInput | ImageScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Image"> | string
    shopId?: StringWithAggregatesFilter<"Image"> | string
    productId?: StringWithAggregatesFilter<"Image"> | string
    shopifyImageId?: StringWithAggregatesFilter<"Image"> | string
    shopifyMediaId?: StringNullableWithAggregatesFilter<"Image"> | string | null
    originalUrl?: StringWithAggregatesFilter<"Image"> | string
    originalFileName?: StringNullableWithAggregatesFilter<"Image"> | string | null
    originalFormat?: StringNullableWithAggregatesFilter<"Image"> | string | null
    originalWidth?: IntNullableWithAggregatesFilter<"Image"> | number | null
    originalHeight?: IntNullableWithAggregatesFilter<"Image"> | number | null
    originalSizeBytes?: IntNullableWithAggregatesFilter<"Image"> | number | null
    optimizedUrl?: StringNullableWithAggregatesFilter<"Image"> | string | null
    optimizedFileName?: StringNullableWithAggregatesFilter<"Image"> | string | null
    optimizedFormat?: StringNullableWithAggregatesFilter<"Image"> | string | null
    optimizedWidth?: IntNullableWithAggregatesFilter<"Image"> | number | null
    optimizedHeight?: IntNullableWithAggregatesFilter<"Image"> | number | null
    optimizedSizeBytes?: IntNullableWithAggregatesFilter<"Image"> | number | null
    compressionPercent?: FloatNullableWithAggregatesFilter<"Image"> | number | null
    savedBytes?: IntNullableWithAggregatesFilter<"Image"> | number | null
    status?: EnumImageStatusWithAggregatesFilter<"Image"> | $Enums.ImageStatus
    optimizedAt?: DateTimeNullableWithAggregatesFilter<"Image"> | Date | string | null
    lastError?: StringNullableWithAggregatesFilter<"Image"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"Image"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"Image"> | Date | string
  }

  export type OptimizationJobWhereInput = {
    AND?: OptimizationJobWhereInput | OptimizationJobWhereInput[]
    OR?: OptimizationJobWhereInput[]
    NOT?: OptimizationJobWhereInput | OptimizationJobWhereInput[]
    id?: StringFilter<"OptimizationJob"> | string
    shopId?: StringFilter<"OptimizationJob"> | string
    productId?: StringFilter<"OptimizationJob"> | string
    imageId?: StringFilter<"OptimizationJob"> | string
    status?: EnumJobStatusFilter<"OptimizationJob"> | $Enums.JobStatus
    targetFormat?: StringNullableFilter<"OptimizationJob"> | string | null
    quality?: IntNullableFilter<"OptimizationJob"> | number | null
    startedAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    completedAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    originalSizeBytes?: IntNullableFilter<"OptimizationJob"> | number | null
    optimizedSizeBytes?: IntNullableFilter<"OptimizationJob"> | number | null
    savedBytes?: IntNullableFilter<"OptimizationJob"> | number | null
    compressionPercent?: FloatNullableFilter<"OptimizationJob"> | number | null
    errorMessage?: StringNullableFilter<"OptimizationJob"> | string | null
    retryCount?: IntFilter<"OptimizationJob"> | number
    workerId?: StringNullableFilter<"OptimizationJob"> | string | null
    leaseToken?: StringNullableFilter<"OptimizationJob"> | string | null
    leaseExpiresAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    heartbeatAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    nextRunAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    maxRetries?: IntFilter<"OptimizationJob"> | number
    lastErrorAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    createdAt?: DateTimeFilter<"OptimizationJob"> | Date | string
    updatedAt?: DateTimeFilter<"OptimizationJob"> | Date | string
    image?: XOR<ImageScalarRelationFilter, ImageWhereInput>
    product?: XOR<ProductScalarRelationFilter, ProductWhereInput>
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }

  export type OptimizationJobOrderByWithRelationInput = {
    id?: SortOrder
    shopId?: SortOrder
    productId?: SortOrder
    imageId?: SortOrder
    status?: SortOrder
    targetFormat?: SortOrderInput | SortOrder
    quality?: SortOrderInput | SortOrder
    startedAt?: SortOrderInput | SortOrder
    completedAt?: SortOrderInput | SortOrder
    originalSizeBytes?: SortOrderInput | SortOrder
    optimizedSizeBytes?: SortOrderInput | SortOrder
    savedBytes?: SortOrderInput | SortOrder
    compressionPercent?: SortOrderInput | SortOrder
    errorMessage?: SortOrderInput | SortOrder
    retryCount?: SortOrder
    workerId?: SortOrderInput | SortOrder
    leaseToken?: SortOrderInput | SortOrder
    leaseExpiresAt?: SortOrderInput | SortOrder
    heartbeatAt?: SortOrderInput | SortOrder
    nextRunAt?: SortOrderInput | SortOrder
    maxRetries?: SortOrder
    lastErrorAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    image?: ImageOrderByWithRelationInput
    product?: ProductOrderByWithRelationInput
    shop?: ShopOrderByWithRelationInput
  }

  export type OptimizationJobWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: OptimizationJobWhereInput | OptimizationJobWhereInput[]
    OR?: OptimizationJobWhereInput[]
    NOT?: OptimizationJobWhereInput | OptimizationJobWhereInput[]
    shopId?: StringFilter<"OptimizationJob"> | string
    productId?: StringFilter<"OptimizationJob"> | string
    imageId?: StringFilter<"OptimizationJob"> | string
    status?: EnumJobStatusFilter<"OptimizationJob"> | $Enums.JobStatus
    targetFormat?: StringNullableFilter<"OptimizationJob"> | string | null
    quality?: IntNullableFilter<"OptimizationJob"> | number | null
    startedAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    completedAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    originalSizeBytes?: IntNullableFilter<"OptimizationJob"> | number | null
    optimizedSizeBytes?: IntNullableFilter<"OptimizationJob"> | number | null
    savedBytes?: IntNullableFilter<"OptimizationJob"> | number | null
    compressionPercent?: FloatNullableFilter<"OptimizationJob"> | number | null
    errorMessage?: StringNullableFilter<"OptimizationJob"> | string | null
    retryCount?: IntFilter<"OptimizationJob"> | number
    workerId?: StringNullableFilter<"OptimizationJob"> | string | null
    leaseToken?: StringNullableFilter<"OptimizationJob"> | string | null
    leaseExpiresAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    heartbeatAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    nextRunAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    maxRetries?: IntFilter<"OptimizationJob"> | number
    lastErrorAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    createdAt?: DateTimeFilter<"OptimizationJob"> | Date | string
    updatedAt?: DateTimeFilter<"OptimizationJob"> | Date | string
    image?: XOR<ImageScalarRelationFilter, ImageWhereInput>
    product?: XOR<ProductScalarRelationFilter, ProductWhereInput>
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }, "id">

  export type OptimizationJobOrderByWithAggregationInput = {
    id?: SortOrder
    shopId?: SortOrder
    productId?: SortOrder
    imageId?: SortOrder
    status?: SortOrder
    targetFormat?: SortOrderInput | SortOrder
    quality?: SortOrderInput | SortOrder
    startedAt?: SortOrderInput | SortOrder
    completedAt?: SortOrderInput | SortOrder
    originalSizeBytes?: SortOrderInput | SortOrder
    optimizedSizeBytes?: SortOrderInput | SortOrder
    savedBytes?: SortOrderInput | SortOrder
    compressionPercent?: SortOrderInput | SortOrder
    errorMessage?: SortOrderInput | SortOrder
    retryCount?: SortOrder
    workerId?: SortOrderInput | SortOrder
    leaseToken?: SortOrderInput | SortOrder
    leaseExpiresAt?: SortOrderInput | SortOrder
    heartbeatAt?: SortOrderInput | SortOrder
    nextRunAt?: SortOrderInput | SortOrder
    maxRetries?: SortOrder
    lastErrorAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: OptimizationJobCountOrderByAggregateInput
    _avg?: OptimizationJobAvgOrderByAggregateInput
    _max?: OptimizationJobMaxOrderByAggregateInput
    _min?: OptimizationJobMinOrderByAggregateInput
    _sum?: OptimizationJobSumOrderByAggregateInput
  }

  export type OptimizationJobScalarWhereWithAggregatesInput = {
    AND?: OptimizationJobScalarWhereWithAggregatesInput | OptimizationJobScalarWhereWithAggregatesInput[]
    OR?: OptimizationJobScalarWhereWithAggregatesInput[]
    NOT?: OptimizationJobScalarWhereWithAggregatesInput | OptimizationJobScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"OptimizationJob"> | string
    shopId?: StringWithAggregatesFilter<"OptimizationJob"> | string
    productId?: StringWithAggregatesFilter<"OptimizationJob"> | string
    imageId?: StringWithAggregatesFilter<"OptimizationJob"> | string
    status?: EnumJobStatusWithAggregatesFilter<"OptimizationJob"> | $Enums.JobStatus
    targetFormat?: StringNullableWithAggregatesFilter<"OptimizationJob"> | string | null
    quality?: IntNullableWithAggregatesFilter<"OptimizationJob"> | number | null
    startedAt?: DateTimeNullableWithAggregatesFilter<"OptimizationJob"> | Date | string | null
    completedAt?: DateTimeNullableWithAggregatesFilter<"OptimizationJob"> | Date | string | null
    originalSizeBytes?: IntNullableWithAggregatesFilter<"OptimizationJob"> | number | null
    optimizedSizeBytes?: IntNullableWithAggregatesFilter<"OptimizationJob"> | number | null
    savedBytes?: IntNullableWithAggregatesFilter<"OptimizationJob"> | number | null
    compressionPercent?: FloatNullableWithAggregatesFilter<"OptimizationJob"> | number | null
    errorMessage?: StringNullableWithAggregatesFilter<"OptimizationJob"> | string | null
    retryCount?: IntWithAggregatesFilter<"OptimizationJob"> | number
    workerId?: StringNullableWithAggregatesFilter<"OptimizationJob"> | string | null
    leaseToken?: StringNullableWithAggregatesFilter<"OptimizationJob"> | string | null
    leaseExpiresAt?: DateTimeNullableWithAggregatesFilter<"OptimizationJob"> | Date | string | null
    heartbeatAt?: DateTimeNullableWithAggregatesFilter<"OptimizationJob"> | Date | string | null
    nextRunAt?: DateTimeNullableWithAggregatesFilter<"OptimizationJob"> | Date | string | null
    maxRetries?: IntWithAggregatesFilter<"OptimizationJob"> | number
    lastErrorAt?: DateTimeNullableWithAggregatesFilter<"OptimizationJob"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"OptimizationJob"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"OptimizationJob"> | Date | string
  }

  export type ShopSettingsWhereInput = {
    AND?: ShopSettingsWhereInput | ShopSettingsWhereInput[]
    OR?: ShopSettingsWhereInput[]
    NOT?: ShopSettingsWhereInput | ShopSettingsWhereInput[]
    id?: StringFilter<"ShopSettings"> | string
    shopId?: StringFilter<"ShopSettings"> | string
    autoOptimize?: BoolFilter<"ShopSettings"> | boolean
    enableWebP?: BoolFilter<"ShopSettings"> | boolean
    enableAvif?: BoolFilter<"ShopSettings"> | boolean
    compressionQuality?: IntFilter<"ShopSettings"> | number
    enableResize?: BoolFilter<"ShopSettings"> | boolean
    maxWidth?: IntNullableFilter<"ShopSettings"> | number | null
    maxHeight?: IntNullableFilter<"ShopSettings"> | number | null
    enableAiAltText?: BoolFilter<"ShopSettings"> | boolean
    createdAt?: DateTimeFilter<"ShopSettings"> | Date | string
    updatedAt?: DateTimeFilter<"ShopSettings"> | Date | string
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }

  export type ShopSettingsOrderByWithRelationInput = {
    id?: SortOrder
    shopId?: SortOrder
    autoOptimize?: SortOrder
    enableWebP?: SortOrder
    enableAvif?: SortOrder
    compressionQuality?: SortOrder
    enableResize?: SortOrder
    maxWidth?: SortOrderInput | SortOrder
    maxHeight?: SortOrderInput | SortOrder
    enableAiAltText?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    shop?: ShopOrderByWithRelationInput
  }

  export type ShopSettingsWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    shopId?: string
    AND?: ShopSettingsWhereInput | ShopSettingsWhereInput[]
    OR?: ShopSettingsWhereInput[]
    NOT?: ShopSettingsWhereInput | ShopSettingsWhereInput[]
    autoOptimize?: BoolFilter<"ShopSettings"> | boolean
    enableWebP?: BoolFilter<"ShopSettings"> | boolean
    enableAvif?: BoolFilter<"ShopSettings"> | boolean
    compressionQuality?: IntFilter<"ShopSettings"> | number
    enableResize?: BoolFilter<"ShopSettings"> | boolean
    maxWidth?: IntNullableFilter<"ShopSettings"> | number | null
    maxHeight?: IntNullableFilter<"ShopSettings"> | number | null
    enableAiAltText?: BoolFilter<"ShopSettings"> | boolean
    createdAt?: DateTimeFilter<"ShopSettings"> | Date | string
    updatedAt?: DateTimeFilter<"ShopSettings"> | Date | string
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }, "id" | "shopId">

  export type ShopSettingsOrderByWithAggregationInput = {
    id?: SortOrder
    shopId?: SortOrder
    autoOptimize?: SortOrder
    enableWebP?: SortOrder
    enableAvif?: SortOrder
    compressionQuality?: SortOrder
    enableResize?: SortOrder
    maxWidth?: SortOrderInput | SortOrder
    maxHeight?: SortOrderInput | SortOrder
    enableAiAltText?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ShopSettingsCountOrderByAggregateInput
    _avg?: ShopSettingsAvgOrderByAggregateInput
    _max?: ShopSettingsMaxOrderByAggregateInput
    _min?: ShopSettingsMinOrderByAggregateInput
    _sum?: ShopSettingsSumOrderByAggregateInput
  }

  export type ShopSettingsScalarWhereWithAggregatesInput = {
    AND?: ShopSettingsScalarWhereWithAggregatesInput | ShopSettingsScalarWhereWithAggregatesInput[]
    OR?: ShopSettingsScalarWhereWithAggregatesInput[]
    NOT?: ShopSettingsScalarWhereWithAggregatesInput | ShopSettingsScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ShopSettings"> | string
    shopId?: StringWithAggregatesFilter<"ShopSettings"> | string
    autoOptimize?: BoolWithAggregatesFilter<"ShopSettings"> | boolean
    enableWebP?: BoolWithAggregatesFilter<"ShopSettings"> | boolean
    enableAvif?: BoolWithAggregatesFilter<"ShopSettings"> | boolean
    compressionQuality?: IntWithAggregatesFilter<"ShopSettings"> | number
    enableResize?: BoolWithAggregatesFilter<"ShopSettings"> | boolean
    maxWidth?: IntNullableWithAggregatesFilter<"ShopSettings"> | number | null
    maxHeight?: IntNullableWithAggregatesFilter<"ShopSettings"> | number | null
    enableAiAltText?: BoolWithAggregatesFilter<"ShopSettings"> | boolean
    createdAt?: DateTimeWithAggregatesFilter<"ShopSettings"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"ShopSettings"> | Date | string
  }

  export type ImageOptimizationWhereInput = {
    AND?: ImageOptimizationWhereInput | ImageOptimizationWhereInput[]
    OR?: ImageOptimizationWhereInput[]
    NOT?: ImageOptimizationWhereInput | ImageOptimizationWhereInput[]
    id?: StringFilter<"ImageOptimization"> | string
    shop?: StringFilter<"ImageOptimization"> | string
    fileId?: StringFilter<"ImageOptimization"> | string
    originalFileName?: StringNullableFilter<"ImageOptimization"> | string | null
    optimizedFileName?: StringNullableFilter<"ImageOptimization"> | string | null
    originalUrl?: StringFilter<"ImageOptimization"> | string
    optimizedUrl?: StringNullableFilter<"ImageOptimization"> | string | null
    originalSize?: IntFilter<"ImageOptimization"> | number
    optimizedSize?: IntFilter<"ImageOptimization"> | number
    savedBytes?: IntFilter<"ImageOptimization"> | number
    savedPercentage?: FloatFilter<"ImageOptimization"> | number
    originalFormat?: StringNullableFilter<"ImageOptimization"> | string | null
    optimizedFormat?: StringNullableFilter<"ImageOptimization"> | string | null
    originalWidth?: IntNullableFilter<"ImageOptimization"> | number | null
    originalHeight?: IntNullableFilter<"ImageOptimization"> | number | null
    optimizedWidth?: IntNullableFilter<"ImageOptimization"> | number | null
    optimizedHeight?: IntNullableFilter<"ImageOptimization"> | number | null
    status?: EnumOptimizationRecordStatusFilter<"ImageOptimization"> | $Enums.OptimizationRecordStatus
    errorMessage?: StringNullableFilter<"ImageOptimization"> | string | null
    createdAt?: DateTimeFilter<"ImageOptimization"> | Date | string
    updatedAt?: DateTimeFilter<"ImageOptimization"> | Date | string
  }

  export type ImageOptimizationOrderByWithRelationInput = {
    id?: SortOrder
    shop?: SortOrder
    fileId?: SortOrder
    originalFileName?: SortOrderInput | SortOrder
    optimizedFileName?: SortOrderInput | SortOrder
    originalUrl?: SortOrder
    optimizedUrl?: SortOrderInput | SortOrder
    originalSize?: SortOrder
    optimizedSize?: SortOrder
    savedBytes?: SortOrder
    savedPercentage?: SortOrder
    originalFormat?: SortOrderInput | SortOrder
    optimizedFormat?: SortOrderInput | SortOrder
    originalWidth?: SortOrderInput | SortOrder
    originalHeight?: SortOrderInput | SortOrder
    optimizedWidth?: SortOrderInput | SortOrder
    optimizedHeight?: SortOrderInput | SortOrder
    status?: SortOrder
    errorMessage?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageOptimizationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    shop_fileId?: ImageOptimizationShopFileIdCompoundUniqueInput
    AND?: ImageOptimizationWhereInput | ImageOptimizationWhereInput[]
    OR?: ImageOptimizationWhereInput[]
    NOT?: ImageOptimizationWhereInput | ImageOptimizationWhereInput[]
    shop?: StringFilter<"ImageOptimization"> | string
    fileId?: StringFilter<"ImageOptimization"> | string
    originalFileName?: StringNullableFilter<"ImageOptimization"> | string | null
    optimizedFileName?: StringNullableFilter<"ImageOptimization"> | string | null
    originalUrl?: StringFilter<"ImageOptimization"> | string
    optimizedUrl?: StringNullableFilter<"ImageOptimization"> | string | null
    originalSize?: IntFilter<"ImageOptimization"> | number
    optimizedSize?: IntFilter<"ImageOptimization"> | number
    savedBytes?: IntFilter<"ImageOptimization"> | number
    savedPercentage?: FloatFilter<"ImageOptimization"> | number
    originalFormat?: StringNullableFilter<"ImageOptimization"> | string | null
    optimizedFormat?: StringNullableFilter<"ImageOptimization"> | string | null
    originalWidth?: IntNullableFilter<"ImageOptimization"> | number | null
    originalHeight?: IntNullableFilter<"ImageOptimization"> | number | null
    optimizedWidth?: IntNullableFilter<"ImageOptimization"> | number | null
    optimizedHeight?: IntNullableFilter<"ImageOptimization"> | number | null
    status?: EnumOptimizationRecordStatusFilter<"ImageOptimization"> | $Enums.OptimizationRecordStatus
    errorMessage?: StringNullableFilter<"ImageOptimization"> | string | null
    createdAt?: DateTimeFilter<"ImageOptimization"> | Date | string
    updatedAt?: DateTimeFilter<"ImageOptimization"> | Date | string
  }, "id" | "shop_fileId">

  export type ImageOptimizationOrderByWithAggregationInput = {
    id?: SortOrder
    shop?: SortOrder
    fileId?: SortOrder
    originalFileName?: SortOrderInput | SortOrder
    optimizedFileName?: SortOrderInput | SortOrder
    originalUrl?: SortOrder
    optimizedUrl?: SortOrderInput | SortOrder
    originalSize?: SortOrder
    optimizedSize?: SortOrder
    savedBytes?: SortOrder
    savedPercentage?: SortOrder
    originalFormat?: SortOrderInput | SortOrder
    optimizedFormat?: SortOrderInput | SortOrder
    originalWidth?: SortOrderInput | SortOrder
    originalHeight?: SortOrderInput | SortOrder
    optimizedWidth?: SortOrderInput | SortOrder
    optimizedHeight?: SortOrderInput | SortOrder
    status?: SortOrder
    errorMessage?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ImageOptimizationCountOrderByAggregateInput
    _avg?: ImageOptimizationAvgOrderByAggregateInput
    _max?: ImageOptimizationMaxOrderByAggregateInput
    _min?: ImageOptimizationMinOrderByAggregateInput
    _sum?: ImageOptimizationSumOrderByAggregateInput
  }

  export type ImageOptimizationScalarWhereWithAggregatesInput = {
    AND?: ImageOptimizationScalarWhereWithAggregatesInput | ImageOptimizationScalarWhereWithAggregatesInput[]
    OR?: ImageOptimizationScalarWhereWithAggregatesInput[]
    NOT?: ImageOptimizationScalarWhereWithAggregatesInput | ImageOptimizationScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ImageOptimization"> | string
    shop?: StringWithAggregatesFilter<"ImageOptimization"> | string
    fileId?: StringWithAggregatesFilter<"ImageOptimization"> | string
    originalFileName?: StringNullableWithAggregatesFilter<"ImageOptimization"> | string | null
    optimizedFileName?: StringNullableWithAggregatesFilter<"ImageOptimization"> | string | null
    originalUrl?: StringWithAggregatesFilter<"ImageOptimization"> | string
    optimizedUrl?: StringNullableWithAggregatesFilter<"ImageOptimization"> | string | null
    originalSize?: IntWithAggregatesFilter<"ImageOptimization"> | number
    optimizedSize?: IntWithAggregatesFilter<"ImageOptimization"> | number
    savedBytes?: IntWithAggregatesFilter<"ImageOptimization"> | number
    savedPercentage?: FloatWithAggregatesFilter<"ImageOptimization"> | number
    originalFormat?: StringNullableWithAggregatesFilter<"ImageOptimization"> | string | null
    optimizedFormat?: StringNullableWithAggregatesFilter<"ImageOptimization"> | string | null
    originalWidth?: IntNullableWithAggregatesFilter<"ImageOptimization"> | number | null
    originalHeight?: IntNullableWithAggregatesFilter<"ImageOptimization"> | number | null
    optimizedWidth?: IntNullableWithAggregatesFilter<"ImageOptimization"> | number | null
    optimizedHeight?: IntNullableWithAggregatesFilter<"ImageOptimization"> | number | null
    status?: EnumOptimizationRecordStatusWithAggregatesFilter<"ImageOptimization"> | $Enums.OptimizationRecordStatus
    errorMessage?: StringNullableWithAggregatesFilter<"ImageOptimization"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"ImageOptimization"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"ImageOptimization"> | Date | string
  }

  export type OptimizationSettingsWhereInput = {
    AND?: OptimizationSettingsWhereInput | OptimizationSettingsWhereInput[]
    OR?: OptimizationSettingsWhereInput[]
    NOT?: OptimizationSettingsWhereInput | OptimizationSettingsWhereInput[]
    id?: StringFilter<"OptimizationSettings"> | string
    shop?: StringFilter<"OptimizationSettings"> | string
    outputFormat?: StringFilter<"OptimizationSettings"> | string
    compressionQuality?: IntFilter<"OptimizationSettings"> | number
    preserveDimensions?: BoolFilter<"OptimizationSettings"> | boolean
    skipLargerFiles?: BoolFilter<"OptimizationSettings"> | boolean
    createdAt?: DateTimeFilter<"OptimizationSettings"> | Date | string
    updatedAt?: DateTimeFilter<"OptimizationSettings"> | Date | string
  }

  export type OptimizationSettingsOrderByWithRelationInput = {
    id?: SortOrder
    shop?: SortOrder
    outputFormat?: SortOrder
    compressionQuality?: SortOrder
    preserveDimensions?: SortOrder
    skipLargerFiles?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type OptimizationSettingsWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    shop?: string
    AND?: OptimizationSettingsWhereInput | OptimizationSettingsWhereInput[]
    OR?: OptimizationSettingsWhereInput[]
    NOT?: OptimizationSettingsWhereInput | OptimizationSettingsWhereInput[]
    outputFormat?: StringFilter<"OptimizationSettings"> | string
    compressionQuality?: IntFilter<"OptimizationSettings"> | number
    preserveDimensions?: BoolFilter<"OptimizationSettings"> | boolean
    skipLargerFiles?: BoolFilter<"OptimizationSettings"> | boolean
    createdAt?: DateTimeFilter<"OptimizationSettings"> | Date | string
    updatedAt?: DateTimeFilter<"OptimizationSettings"> | Date | string
  }, "id" | "shop">

  export type OptimizationSettingsOrderByWithAggregationInput = {
    id?: SortOrder
    shop?: SortOrder
    outputFormat?: SortOrder
    compressionQuality?: SortOrder
    preserveDimensions?: SortOrder
    skipLargerFiles?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: OptimizationSettingsCountOrderByAggregateInput
    _avg?: OptimizationSettingsAvgOrderByAggregateInput
    _max?: OptimizationSettingsMaxOrderByAggregateInput
    _min?: OptimizationSettingsMinOrderByAggregateInput
    _sum?: OptimizationSettingsSumOrderByAggregateInput
  }

  export type OptimizationSettingsScalarWhereWithAggregatesInput = {
    AND?: OptimizationSettingsScalarWhereWithAggregatesInput | OptimizationSettingsScalarWhereWithAggregatesInput[]
    OR?: OptimizationSettingsScalarWhereWithAggregatesInput[]
    NOT?: OptimizationSettingsScalarWhereWithAggregatesInput | OptimizationSettingsScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"OptimizationSettings"> | string
    shop?: StringWithAggregatesFilter<"OptimizationSettings"> | string
    outputFormat?: StringWithAggregatesFilter<"OptimizationSettings"> | string
    compressionQuality?: IntWithAggregatesFilter<"OptimizationSettings"> | number
    preserveDimensions?: BoolWithAggregatesFilter<"OptimizationSettings"> | boolean
    skipLargerFiles?: BoolWithAggregatesFilter<"OptimizationSettings"> | boolean
    createdAt?: DateTimeWithAggregatesFilter<"OptimizationSettings"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"OptimizationSettings"> | Date | string
  }

  export type ImageAltTextHistoryWhereInput = {
    AND?: ImageAltTextHistoryWhereInput | ImageAltTextHistoryWhereInput[]
    OR?: ImageAltTextHistoryWhereInput[]
    NOT?: ImageAltTextHistoryWhereInput | ImageAltTextHistoryWhereInput[]
    id?: StringFilter<"ImageAltTextHistory"> | string
    shop?: StringFilter<"ImageAltTextHistory"> | string
    fileId?: StringFilter<"ImageAltTextHistory"> | string
    previousAltText?: StringNullableFilter<"ImageAltTextHistory"> | string | null
    newAltText?: StringFilter<"ImageAltTextHistory"> | string
    source?: StringFilter<"ImageAltTextHistory"> | string
    createdAt?: DateTimeFilter<"ImageAltTextHistory"> | Date | string
  }

  export type ImageAltTextHistoryOrderByWithRelationInput = {
    id?: SortOrder
    shop?: SortOrder
    fileId?: SortOrder
    previousAltText?: SortOrderInput | SortOrder
    newAltText?: SortOrder
    source?: SortOrder
    createdAt?: SortOrder
  }

  export type ImageAltTextHistoryWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: ImageAltTextHistoryWhereInput | ImageAltTextHistoryWhereInput[]
    OR?: ImageAltTextHistoryWhereInput[]
    NOT?: ImageAltTextHistoryWhereInput | ImageAltTextHistoryWhereInput[]
    shop?: StringFilter<"ImageAltTextHistory"> | string
    fileId?: StringFilter<"ImageAltTextHistory"> | string
    previousAltText?: StringNullableFilter<"ImageAltTextHistory"> | string | null
    newAltText?: StringFilter<"ImageAltTextHistory"> | string
    source?: StringFilter<"ImageAltTextHistory"> | string
    createdAt?: DateTimeFilter<"ImageAltTextHistory"> | Date | string
  }, "id">

  export type ImageAltTextHistoryOrderByWithAggregationInput = {
    id?: SortOrder
    shop?: SortOrder
    fileId?: SortOrder
    previousAltText?: SortOrderInput | SortOrder
    newAltText?: SortOrder
    source?: SortOrder
    createdAt?: SortOrder
    _count?: ImageAltTextHistoryCountOrderByAggregateInput
    _max?: ImageAltTextHistoryMaxOrderByAggregateInput
    _min?: ImageAltTextHistoryMinOrderByAggregateInput
  }

  export type ImageAltTextHistoryScalarWhereWithAggregatesInput = {
    AND?: ImageAltTextHistoryScalarWhereWithAggregatesInput | ImageAltTextHistoryScalarWhereWithAggregatesInput[]
    OR?: ImageAltTextHistoryScalarWhereWithAggregatesInput[]
    NOT?: ImageAltTextHistoryScalarWhereWithAggregatesInput | ImageAltTextHistoryScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ImageAltTextHistory"> | string
    shop?: StringWithAggregatesFilter<"ImageAltTextHistory"> | string
    fileId?: StringWithAggregatesFilter<"ImageAltTextHistory"> | string
    previousAltText?: StringNullableWithAggregatesFilter<"ImageAltTextHistory"> | string | null
    newAltText?: StringWithAggregatesFilter<"ImageAltTextHistory"> | string
    source?: StringWithAggregatesFilter<"ImageAltTextHistory"> | string
    createdAt?: DateTimeWithAggregatesFilter<"ImageAltTextHistory"> | Date | string
  }

  export type SubscriptionWhereInput = {
    AND?: SubscriptionWhereInput | SubscriptionWhereInput[]
    OR?: SubscriptionWhereInput[]
    NOT?: SubscriptionWhereInput | SubscriptionWhereInput[]
    id?: StringFilter<"Subscription"> | string
    shopId?: StringFilter<"Subscription"> | string
    shopifySubscriptionId?: StringNullableFilter<"Subscription"> | string | null
    plan?: EnumPlanTierFilter<"Subscription"> | $Enums.PlanTier
    status?: EnumSubscriptionStatusFilter<"Subscription"> | $Enums.SubscriptionStatus
    billingInterval?: StringFilter<"Subscription"> | string
    price?: FloatFilter<"Subscription"> | number
    currency?: StringFilter<"Subscription"> | string
    currentPeriodEnd?: DateTimeNullableFilter<"Subscription"> | Date | string | null
    activatedAt?: DateTimeNullableFilter<"Subscription"> | Date | string | null
    cancelledAt?: DateTimeNullableFilter<"Subscription"> | Date | string | null
    pendingPlan?: EnumPlanTierNullableFilter<"Subscription"> | $Enums.PlanTier | null
    pendingShopifySubscriptionId?: StringNullableFilter<"Subscription"> | string | null
    shopifyEventUpdatedAt?: DateTimeNullableFilter<"Subscription"> | Date | string | null
    lastSyncedAt?: DateTimeNullableFilter<"Subscription"> | Date | string | null
    createdAt?: DateTimeFilter<"Subscription"> | Date | string
    updatedAt?: DateTimeFilter<"Subscription"> | Date | string
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }

  export type SubscriptionOrderByWithRelationInput = {
    id?: SortOrder
    shopId?: SortOrder
    shopifySubscriptionId?: SortOrderInput | SortOrder
    plan?: SortOrder
    status?: SortOrder
    billingInterval?: SortOrder
    price?: SortOrder
    currency?: SortOrder
    currentPeriodEnd?: SortOrderInput | SortOrder
    activatedAt?: SortOrderInput | SortOrder
    cancelledAt?: SortOrderInput | SortOrder
    pendingPlan?: SortOrderInput | SortOrder
    pendingShopifySubscriptionId?: SortOrderInput | SortOrder
    shopifyEventUpdatedAt?: SortOrderInput | SortOrder
    lastSyncedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    shop?: ShopOrderByWithRelationInput
  }

  export type SubscriptionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    shopId?: string
    shopifySubscriptionId?: string
    AND?: SubscriptionWhereInput | SubscriptionWhereInput[]
    OR?: SubscriptionWhereInput[]
    NOT?: SubscriptionWhereInput | SubscriptionWhereInput[]
    plan?: EnumPlanTierFilter<"Subscription"> | $Enums.PlanTier
    status?: EnumSubscriptionStatusFilter<"Subscription"> | $Enums.SubscriptionStatus
    billingInterval?: StringFilter<"Subscription"> | string
    price?: FloatFilter<"Subscription"> | number
    currency?: StringFilter<"Subscription"> | string
    currentPeriodEnd?: DateTimeNullableFilter<"Subscription"> | Date | string | null
    activatedAt?: DateTimeNullableFilter<"Subscription"> | Date | string | null
    cancelledAt?: DateTimeNullableFilter<"Subscription"> | Date | string | null
    pendingPlan?: EnumPlanTierNullableFilter<"Subscription"> | $Enums.PlanTier | null
    pendingShopifySubscriptionId?: StringNullableFilter<"Subscription"> | string | null
    shopifyEventUpdatedAt?: DateTimeNullableFilter<"Subscription"> | Date | string | null
    lastSyncedAt?: DateTimeNullableFilter<"Subscription"> | Date | string | null
    createdAt?: DateTimeFilter<"Subscription"> | Date | string
    updatedAt?: DateTimeFilter<"Subscription"> | Date | string
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }, "id" | "shopId" | "shopifySubscriptionId">

  export type SubscriptionOrderByWithAggregationInput = {
    id?: SortOrder
    shopId?: SortOrder
    shopifySubscriptionId?: SortOrderInput | SortOrder
    plan?: SortOrder
    status?: SortOrder
    billingInterval?: SortOrder
    price?: SortOrder
    currency?: SortOrder
    currentPeriodEnd?: SortOrderInput | SortOrder
    activatedAt?: SortOrderInput | SortOrder
    cancelledAt?: SortOrderInput | SortOrder
    pendingPlan?: SortOrderInput | SortOrder
    pendingShopifySubscriptionId?: SortOrderInput | SortOrder
    shopifyEventUpdatedAt?: SortOrderInput | SortOrder
    lastSyncedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: SubscriptionCountOrderByAggregateInput
    _avg?: SubscriptionAvgOrderByAggregateInput
    _max?: SubscriptionMaxOrderByAggregateInput
    _min?: SubscriptionMinOrderByAggregateInput
    _sum?: SubscriptionSumOrderByAggregateInput
  }

  export type SubscriptionScalarWhereWithAggregatesInput = {
    AND?: SubscriptionScalarWhereWithAggregatesInput | SubscriptionScalarWhereWithAggregatesInput[]
    OR?: SubscriptionScalarWhereWithAggregatesInput[]
    NOT?: SubscriptionScalarWhereWithAggregatesInput | SubscriptionScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Subscription"> | string
    shopId?: StringWithAggregatesFilter<"Subscription"> | string
    shopifySubscriptionId?: StringNullableWithAggregatesFilter<"Subscription"> | string | null
    plan?: EnumPlanTierWithAggregatesFilter<"Subscription"> | $Enums.PlanTier
    status?: EnumSubscriptionStatusWithAggregatesFilter<"Subscription"> | $Enums.SubscriptionStatus
    billingInterval?: StringWithAggregatesFilter<"Subscription"> | string
    price?: FloatWithAggregatesFilter<"Subscription"> | number
    currency?: StringWithAggregatesFilter<"Subscription"> | string
    currentPeriodEnd?: DateTimeNullableWithAggregatesFilter<"Subscription"> | Date | string | null
    activatedAt?: DateTimeNullableWithAggregatesFilter<"Subscription"> | Date | string | null
    cancelledAt?: DateTimeNullableWithAggregatesFilter<"Subscription"> | Date | string | null
    pendingPlan?: EnumPlanTierNullableWithAggregatesFilter<"Subscription"> | $Enums.PlanTier | null
    pendingShopifySubscriptionId?: StringNullableWithAggregatesFilter<"Subscription"> | string | null
    shopifyEventUpdatedAt?: DateTimeNullableWithAggregatesFilter<"Subscription"> | Date | string | null
    lastSyncedAt?: DateTimeNullableWithAggregatesFilter<"Subscription"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"Subscription"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"Subscription"> | Date | string
  }

  export type BillingEventWhereInput = {
    AND?: BillingEventWhereInput | BillingEventWhereInput[]
    OR?: BillingEventWhereInput[]
    NOT?: BillingEventWhereInput | BillingEventWhereInput[]
    id?: StringFilter<"BillingEvent"> | string
    shopId?: StringFilter<"BillingEvent"> | string
    webhookDeliveryId?: StringNullableFilter<"BillingEvent"> | string | null
    topic?: StringFilter<"BillingEvent"> | string
    shopifySubscriptionId?: StringNullableFilter<"BillingEvent"> | string | null
    plan?: EnumPlanTierNullableFilter<"BillingEvent"> | $Enums.PlanTier | null
    status?: StringFilter<"BillingEvent"> | string
    eventOccurredAt?: DateTimeNullableFilter<"BillingEvent"> | Date | string | null
    payloadSummary?: JsonNullableFilter<"BillingEvent">
    createdAt?: DateTimeFilter<"BillingEvent"> | Date | string
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }

  export type BillingEventOrderByWithRelationInput = {
    id?: SortOrder
    shopId?: SortOrder
    webhookDeliveryId?: SortOrderInput | SortOrder
    topic?: SortOrder
    shopifySubscriptionId?: SortOrderInput | SortOrder
    plan?: SortOrderInput | SortOrder
    status?: SortOrder
    eventOccurredAt?: SortOrderInput | SortOrder
    payloadSummary?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    shop?: ShopOrderByWithRelationInput
  }

  export type BillingEventWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    webhookDeliveryId?: string
    AND?: BillingEventWhereInput | BillingEventWhereInput[]
    OR?: BillingEventWhereInput[]
    NOT?: BillingEventWhereInput | BillingEventWhereInput[]
    shopId?: StringFilter<"BillingEvent"> | string
    topic?: StringFilter<"BillingEvent"> | string
    shopifySubscriptionId?: StringNullableFilter<"BillingEvent"> | string | null
    plan?: EnumPlanTierNullableFilter<"BillingEvent"> | $Enums.PlanTier | null
    status?: StringFilter<"BillingEvent"> | string
    eventOccurredAt?: DateTimeNullableFilter<"BillingEvent"> | Date | string | null
    payloadSummary?: JsonNullableFilter<"BillingEvent">
    createdAt?: DateTimeFilter<"BillingEvent"> | Date | string
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }, "id" | "webhookDeliveryId">

  export type BillingEventOrderByWithAggregationInput = {
    id?: SortOrder
    shopId?: SortOrder
    webhookDeliveryId?: SortOrderInput | SortOrder
    topic?: SortOrder
    shopifySubscriptionId?: SortOrderInput | SortOrder
    plan?: SortOrderInput | SortOrder
    status?: SortOrder
    eventOccurredAt?: SortOrderInput | SortOrder
    payloadSummary?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: BillingEventCountOrderByAggregateInput
    _max?: BillingEventMaxOrderByAggregateInput
    _min?: BillingEventMinOrderByAggregateInput
  }

  export type BillingEventScalarWhereWithAggregatesInput = {
    AND?: BillingEventScalarWhereWithAggregatesInput | BillingEventScalarWhereWithAggregatesInput[]
    OR?: BillingEventScalarWhereWithAggregatesInput[]
    NOT?: BillingEventScalarWhereWithAggregatesInput | BillingEventScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"BillingEvent"> | string
    shopId?: StringWithAggregatesFilter<"BillingEvent"> | string
    webhookDeliveryId?: StringNullableWithAggregatesFilter<"BillingEvent"> | string | null
    topic?: StringWithAggregatesFilter<"BillingEvent"> | string
    shopifySubscriptionId?: StringNullableWithAggregatesFilter<"BillingEvent"> | string | null
    plan?: EnumPlanTierNullableWithAggregatesFilter<"BillingEvent"> | $Enums.PlanTier | null
    status?: StringWithAggregatesFilter<"BillingEvent"> | string
    eventOccurredAt?: DateTimeNullableWithAggregatesFilter<"BillingEvent"> | Date | string | null
    payloadSummary?: JsonNullableWithAggregatesFilter<"BillingEvent">
    createdAt?: DateTimeWithAggregatesFilter<"BillingEvent"> | Date | string
  }

  export type SessionCreateInput = {
    id: string
    shop: string
    state: string
    isOnline?: boolean
    scope?: string | null
    expires?: Date | string | null
    accessToken: string
    firstName?: string | null
    lastName?: string | null
    email?: string | null
    accountOwner?: boolean
    locale?: string | null
    collaborator?: boolean | null
    emailVerified?: boolean | null
    refreshToken?: string | null
    refreshTokenExpires?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    userId?: bigint | number | null
  }

  export type SessionUncheckedCreateInput = {
    id: string
    shop: string
    state: string
    isOnline?: boolean
    scope?: string | null
    expires?: Date | string | null
    accessToken: string
    firstName?: string | null
    lastName?: string | null
    email?: string | null
    accountOwner?: boolean
    locale?: string | null
    collaborator?: boolean | null
    emailVerified?: boolean | null
    refreshToken?: string | null
    refreshTokenExpires?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    userId?: bigint | number | null
  }

  export type SessionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    state?: StringFieldUpdateOperationsInput | string
    isOnline?: BoolFieldUpdateOperationsInput | boolean
    scope?: NullableStringFieldUpdateOperationsInput | string | null
    expires?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    accessToken?: StringFieldUpdateOperationsInput | string
    firstName?: NullableStringFieldUpdateOperationsInput | string | null
    lastName?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    accountOwner?: BoolFieldUpdateOperationsInput | boolean
    locale?: NullableStringFieldUpdateOperationsInput | string | null
    collaborator?: NullableBoolFieldUpdateOperationsInput | boolean | null
    emailVerified?: NullableBoolFieldUpdateOperationsInput | boolean | null
    refreshToken?: NullableStringFieldUpdateOperationsInput | string | null
    refreshTokenExpires?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    userId?: NullableBigIntFieldUpdateOperationsInput | bigint | number | null
  }

  export type SessionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    state?: StringFieldUpdateOperationsInput | string
    isOnline?: BoolFieldUpdateOperationsInput | boolean
    scope?: NullableStringFieldUpdateOperationsInput | string | null
    expires?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    accessToken?: StringFieldUpdateOperationsInput | string
    firstName?: NullableStringFieldUpdateOperationsInput | string | null
    lastName?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    accountOwner?: BoolFieldUpdateOperationsInput | boolean
    locale?: NullableStringFieldUpdateOperationsInput | string | null
    collaborator?: NullableBoolFieldUpdateOperationsInput | boolean | null
    emailVerified?: NullableBoolFieldUpdateOperationsInput | boolean | null
    refreshToken?: NullableStringFieldUpdateOperationsInput | string | null
    refreshTokenExpires?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    userId?: NullableBigIntFieldUpdateOperationsInput | bigint | number | null
  }

  export type SessionCreateManyInput = {
    id: string
    shop: string
    state: string
    isOnline?: boolean
    scope?: string | null
    expires?: Date | string | null
    accessToken: string
    firstName?: string | null
    lastName?: string | null
    email?: string | null
    accountOwner?: boolean
    locale?: string | null
    collaborator?: boolean | null
    emailVerified?: boolean | null
    refreshToken?: string | null
    refreshTokenExpires?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    userId?: bigint | number | null
  }

  export type SessionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    state?: StringFieldUpdateOperationsInput | string
    isOnline?: BoolFieldUpdateOperationsInput | boolean
    scope?: NullableStringFieldUpdateOperationsInput | string | null
    expires?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    accessToken?: StringFieldUpdateOperationsInput | string
    firstName?: NullableStringFieldUpdateOperationsInput | string | null
    lastName?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    accountOwner?: BoolFieldUpdateOperationsInput | boolean
    locale?: NullableStringFieldUpdateOperationsInput | string | null
    collaborator?: NullableBoolFieldUpdateOperationsInput | boolean | null
    emailVerified?: NullableBoolFieldUpdateOperationsInput | boolean | null
    refreshToken?: NullableStringFieldUpdateOperationsInput | string | null
    refreshTokenExpires?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    userId?: NullableBigIntFieldUpdateOperationsInput | bigint | number | null
  }

  export type SessionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    state?: StringFieldUpdateOperationsInput | string
    isOnline?: BoolFieldUpdateOperationsInput | boolean
    scope?: NullableStringFieldUpdateOperationsInput | string | null
    expires?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    accessToken?: StringFieldUpdateOperationsInput | string
    firstName?: NullableStringFieldUpdateOperationsInput | string | null
    lastName?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    accountOwner?: BoolFieldUpdateOperationsInput | boolean
    locale?: NullableStringFieldUpdateOperationsInput | string | null
    collaborator?: NullableBoolFieldUpdateOperationsInput | boolean | null
    emailVerified?: NullableBoolFieldUpdateOperationsInput | boolean | null
    refreshToken?: NullableStringFieldUpdateOperationsInput | string | null
    refreshTokenExpires?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    userId?: NullableBigIntFieldUpdateOperationsInput | bigint | number | null
  }

  export type ShopCreateInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageCreateNestedManyWithoutShopInput
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutShopInput
    products?: ProductCreateNestedManyWithoutShopInput
    settings?: ShopSettingsCreateNestedOneWithoutShopInput
    subscription?: SubscriptionCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageUncheckedCreateNestedManyWithoutShopInput
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutShopInput
    products?: ProductUncheckedCreateNestedManyWithoutShopInput
    settings?: ShopSettingsUncheckedCreateNestedOneWithoutShopInput
    subscription?: SubscriptionUncheckedCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUpdateManyWithoutShopNestedInput
    optimizationJobs?: OptimizationJobUpdateManyWithoutShopNestedInput
    products?: ProductUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUpdateOneWithoutShopNestedInput
    subscription?: SubscriptionUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUncheckedUpdateManyWithoutShopNestedInput
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutShopNestedInput
    products?: ProductUncheckedUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUncheckedUpdateOneWithoutShopNestedInput
    subscription?: SubscriptionUncheckedUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUncheckedUpdateManyWithoutShopNestedInput
  }

  export type ShopCreateManyInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProductCreateInput = {
    id?: string
    shopifyProductId: string
    title: string
    handle?: string | null
    status?: string | null
    vendor?: string | null
    productType?: string | null
    lastSyncedAt?: Date | string | null
    imageCount?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageCreateNestedManyWithoutProductInput
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutProductInput
    shop: ShopCreateNestedOneWithoutProductsInput
  }

  export type ProductUncheckedCreateInput = {
    id?: string
    shopId: string
    shopifyProductId: string
    title: string
    handle?: string | null
    status?: string | null
    vendor?: string | null
    productType?: string | null
    lastSyncedAt?: Date | string | null
    imageCount?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageUncheckedCreateNestedManyWithoutProductInput
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutProductInput
  }

  export type ProductUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyProductId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    handle?: NullableStringFieldUpdateOperationsInput | string | null
    status?: NullableStringFieldUpdateOperationsInput | string | null
    vendor?: NullableStringFieldUpdateOperationsInput | string | null
    productType?: NullableStringFieldUpdateOperationsInput | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    imageCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUpdateManyWithoutProductNestedInput
    optimizationJobs?: OptimizationJobUpdateManyWithoutProductNestedInput
    shop?: ShopUpdateOneRequiredWithoutProductsNestedInput
  }

  export type ProductUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    shopifyProductId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    handle?: NullableStringFieldUpdateOperationsInput | string | null
    status?: NullableStringFieldUpdateOperationsInput | string | null
    vendor?: NullableStringFieldUpdateOperationsInput | string | null
    productType?: NullableStringFieldUpdateOperationsInput | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    imageCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUncheckedUpdateManyWithoutProductNestedInput
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutProductNestedInput
  }

  export type ProductCreateManyInput = {
    id?: string
    shopId: string
    shopifyProductId: string
    title: string
    handle?: string | null
    status?: string | null
    vendor?: string | null
    productType?: string | null
    lastSyncedAt?: Date | string | null
    imageCount?: number
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ProductUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyProductId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    handle?: NullableStringFieldUpdateOperationsInput | string | null
    status?: NullableStringFieldUpdateOperationsInput | string | null
    vendor?: NullableStringFieldUpdateOperationsInput | string | null
    productType?: NullableStringFieldUpdateOperationsInput | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    imageCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProductUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    shopifyProductId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    handle?: NullableStringFieldUpdateOperationsInput | string | null
    status?: NullableStringFieldUpdateOperationsInput | string | null
    vendor?: NullableStringFieldUpdateOperationsInput | string | null
    productType?: NullableStringFieldUpdateOperationsInput | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    imageCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageCreateInput = {
    id?: string
    shopifyImageId: string
    shopifyMediaId?: string | null
    originalUrl: string
    originalFileName?: string | null
    originalFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    originalSizeBytes?: number | null
    optimizedUrl?: string | null
    optimizedFileName?: string | null
    optimizedFormat?: string | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    optimizedSizeBytes?: number | null
    compressionPercent?: number | null
    savedBytes?: number | null
    status?: $Enums.ImageStatus
    optimizedAt?: Date | string | null
    lastError?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    product: ProductCreateNestedOneWithoutImagesInput
    shop: ShopCreateNestedOneWithoutImagesInput
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutImageInput
  }

  export type ImageUncheckedCreateInput = {
    id?: string
    shopId: string
    productId: string
    shopifyImageId: string
    shopifyMediaId?: string | null
    originalUrl: string
    originalFileName?: string | null
    originalFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    originalSizeBytes?: number | null
    optimizedUrl?: string | null
    optimizedFileName?: string | null
    optimizedFormat?: string | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    optimizedSizeBytes?: number | null
    compressionPercent?: number | null
    savedBytes?: number | null
    status?: $Enums.ImageStatus
    optimizedAt?: Date | string | null
    lastError?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutImageInput
  }

  export type ImageUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    product?: ProductUpdateOneRequiredWithoutImagesNestedInput
    shop?: ShopUpdateOneRequiredWithoutImagesNestedInput
    optimizationJobs?: OptimizationJobUpdateManyWithoutImageNestedInput
  }

  export type ImageUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    productId?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutImageNestedInput
  }

  export type ImageCreateManyInput = {
    id?: string
    shopId: string
    productId: string
    shopifyImageId: string
    shopifyMediaId?: string | null
    originalUrl: string
    originalFileName?: string | null
    originalFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    originalSizeBytes?: number | null
    optimizedUrl?: string | null
    optimizedFileName?: string | null
    optimizedFormat?: string | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    optimizedSizeBytes?: number | null
    compressionPercent?: number | null
    savedBytes?: number | null
    status?: $Enums.ImageStatus
    optimizedAt?: Date | string | null
    lastError?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    productId?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationJobCreateInput = {
    id?: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    image: ImageCreateNestedOneWithoutOptimizationJobsInput
    product: ProductCreateNestedOneWithoutOptimizationJobsInput
    shop: ShopCreateNestedOneWithoutOptimizationJobsInput
  }

  export type OptimizationJobUncheckedCreateInput = {
    id?: string
    shopId: string
    productId: string
    imageId: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type OptimizationJobUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    image?: ImageUpdateOneRequiredWithoutOptimizationJobsNestedInput
    product?: ProductUpdateOneRequiredWithoutOptimizationJobsNestedInput
    shop?: ShopUpdateOneRequiredWithoutOptimizationJobsNestedInput
  }

  export type OptimizationJobUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    productId?: StringFieldUpdateOperationsInput | string
    imageId?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationJobCreateManyInput = {
    id?: string
    shopId: string
    productId: string
    imageId: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type OptimizationJobUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationJobUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    productId?: StringFieldUpdateOperationsInput | string
    imageId?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopSettingsCreateInput = {
    id?: string
    autoOptimize?: boolean
    enableWebP?: boolean
    enableAvif?: boolean
    compressionQuality?: number
    enableResize?: boolean
    maxWidth?: number | null
    maxHeight?: number | null
    enableAiAltText?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    shop: ShopCreateNestedOneWithoutSettingsInput
  }

  export type ShopSettingsUncheckedCreateInput = {
    id?: string
    shopId: string
    autoOptimize?: boolean
    enableWebP?: boolean
    enableAvif?: boolean
    compressionQuality?: number
    enableResize?: boolean
    maxWidth?: number | null
    maxHeight?: number | null
    enableAiAltText?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopSettingsUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    autoOptimize?: BoolFieldUpdateOperationsInput | boolean
    enableWebP?: BoolFieldUpdateOperationsInput | boolean
    enableAvif?: BoolFieldUpdateOperationsInput | boolean
    compressionQuality?: IntFieldUpdateOperationsInput | number
    enableResize?: BoolFieldUpdateOperationsInput | boolean
    maxWidth?: NullableIntFieldUpdateOperationsInput | number | null
    maxHeight?: NullableIntFieldUpdateOperationsInput | number | null
    enableAiAltText?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    shop?: ShopUpdateOneRequiredWithoutSettingsNestedInput
  }

  export type ShopSettingsUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    autoOptimize?: BoolFieldUpdateOperationsInput | boolean
    enableWebP?: BoolFieldUpdateOperationsInput | boolean
    enableAvif?: BoolFieldUpdateOperationsInput | boolean
    compressionQuality?: IntFieldUpdateOperationsInput | number
    enableResize?: BoolFieldUpdateOperationsInput | boolean
    maxWidth?: NullableIntFieldUpdateOperationsInput | number | null
    maxHeight?: NullableIntFieldUpdateOperationsInput | number | null
    enableAiAltText?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopSettingsCreateManyInput = {
    id?: string
    shopId: string
    autoOptimize?: boolean
    enableWebP?: boolean
    enableAvif?: boolean
    compressionQuality?: number
    enableResize?: boolean
    maxWidth?: number | null
    maxHeight?: number | null
    enableAiAltText?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopSettingsUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    autoOptimize?: BoolFieldUpdateOperationsInput | boolean
    enableWebP?: BoolFieldUpdateOperationsInput | boolean
    enableAvif?: BoolFieldUpdateOperationsInput | boolean
    compressionQuality?: IntFieldUpdateOperationsInput | number
    enableResize?: BoolFieldUpdateOperationsInput | boolean
    maxWidth?: NullableIntFieldUpdateOperationsInput | number | null
    maxHeight?: NullableIntFieldUpdateOperationsInput | number | null
    enableAiAltText?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopSettingsUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    autoOptimize?: BoolFieldUpdateOperationsInput | boolean
    enableWebP?: BoolFieldUpdateOperationsInput | boolean
    enableAvif?: BoolFieldUpdateOperationsInput | boolean
    compressionQuality?: IntFieldUpdateOperationsInput | number
    enableResize?: BoolFieldUpdateOperationsInput | boolean
    maxWidth?: NullableIntFieldUpdateOperationsInput | number | null
    maxHeight?: NullableIntFieldUpdateOperationsInput | number | null
    enableAiAltText?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageOptimizationCreateInput = {
    id?: string
    shop: string
    fileId: string
    originalFileName?: string | null
    optimizedFileName?: string | null
    originalUrl: string
    optimizedUrl?: string | null
    originalSize: number
    optimizedSize: number
    savedBytes: number
    savedPercentage: number
    originalFormat?: string | null
    optimizedFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    status?: $Enums.OptimizationRecordStatus
    errorMessage?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageOptimizationUncheckedCreateInput = {
    id?: string
    shop: string
    fileId: string
    originalFileName?: string | null
    optimizedFileName?: string | null
    originalUrl: string
    optimizedUrl?: string | null
    originalSize: number
    optimizedSize: number
    savedBytes: number
    savedPercentage: number
    originalFormat?: string | null
    optimizedFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    status?: $Enums.OptimizationRecordStatus
    errorMessage?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageOptimizationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    fileId?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    originalSize?: IntFieldUpdateOperationsInput | number
    optimizedSize?: IntFieldUpdateOperationsInput | number
    savedBytes?: IntFieldUpdateOperationsInput | number
    savedPercentage?: FloatFieldUpdateOperationsInput | number
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumOptimizationRecordStatusFieldUpdateOperationsInput | $Enums.OptimizationRecordStatus
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageOptimizationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    fileId?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    originalSize?: IntFieldUpdateOperationsInput | number
    optimizedSize?: IntFieldUpdateOperationsInput | number
    savedBytes?: IntFieldUpdateOperationsInput | number
    savedPercentage?: FloatFieldUpdateOperationsInput | number
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumOptimizationRecordStatusFieldUpdateOperationsInput | $Enums.OptimizationRecordStatus
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageOptimizationCreateManyInput = {
    id?: string
    shop: string
    fileId: string
    originalFileName?: string | null
    optimizedFileName?: string | null
    originalUrl: string
    optimizedUrl?: string | null
    originalSize: number
    optimizedSize: number
    savedBytes: number
    savedPercentage: number
    originalFormat?: string | null
    optimizedFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    status?: $Enums.OptimizationRecordStatus
    errorMessage?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageOptimizationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    fileId?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    originalSize?: IntFieldUpdateOperationsInput | number
    optimizedSize?: IntFieldUpdateOperationsInput | number
    savedBytes?: IntFieldUpdateOperationsInput | number
    savedPercentage?: FloatFieldUpdateOperationsInput | number
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumOptimizationRecordStatusFieldUpdateOperationsInput | $Enums.OptimizationRecordStatus
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageOptimizationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    fileId?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    originalSize?: IntFieldUpdateOperationsInput | number
    optimizedSize?: IntFieldUpdateOperationsInput | number
    savedBytes?: IntFieldUpdateOperationsInput | number
    savedPercentage?: FloatFieldUpdateOperationsInput | number
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumOptimizationRecordStatusFieldUpdateOperationsInput | $Enums.OptimizationRecordStatus
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationSettingsCreateInput = {
    id?: string
    shop: string
    outputFormat?: string
    compressionQuality?: number
    preserveDimensions?: boolean
    skipLargerFiles?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type OptimizationSettingsUncheckedCreateInput = {
    id?: string
    shop: string
    outputFormat?: string
    compressionQuality?: number
    preserveDimensions?: boolean
    skipLargerFiles?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type OptimizationSettingsUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    outputFormat?: StringFieldUpdateOperationsInput | string
    compressionQuality?: IntFieldUpdateOperationsInput | number
    preserveDimensions?: BoolFieldUpdateOperationsInput | boolean
    skipLargerFiles?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationSettingsUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    outputFormat?: StringFieldUpdateOperationsInput | string
    compressionQuality?: IntFieldUpdateOperationsInput | number
    preserveDimensions?: BoolFieldUpdateOperationsInput | boolean
    skipLargerFiles?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationSettingsCreateManyInput = {
    id?: string
    shop: string
    outputFormat?: string
    compressionQuality?: number
    preserveDimensions?: boolean
    skipLargerFiles?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type OptimizationSettingsUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    outputFormat?: StringFieldUpdateOperationsInput | string
    compressionQuality?: IntFieldUpdateOperationsInput | number
    preserveDimensions?: BoolFieldUpdateOperationsInput | boolean
    skipLargerFiles?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationSettingsUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    outputFormat?: StringFieldUpdateOperationsInput | string
    compressionQuality?: IntFieldUpdateOperationsInput | number
    preserveDimensions?: BoolFieldUpdateOperationsInput | boolean
    skipLargerFiles?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageAltTextHistoryCreateInput = {
    id?: string
    shop: string
    fileId: string
    previousAltText?: string | null
    newAltText: string
    source?: string
    createdAt?: Date | string
  }

  export type ImageAltTextHistoryUncheckedCreateInput = {
    id?: string
    shop: string
    fileId: string
    previousAltText?: string | null
    newAltText: string
    source?: string
    createdAt?: Date | string
  }

  export type ImageAltTextHistoryUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    fileId?: StringFieldUpdateOperationsInput | string
    previousAltText?: NullableStringFieldUpdateOperationsInput | string | null
    newAltText?: StringFieldUpdateOperationsInput | string
    source?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageAltTextHistoryUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    fileId?: StringFieldUpdateOperationsInput | string
    previousAltText?: NullableStringFieldUpdateOperationsInput | string | null
    newAltText?: StringFieldUpdateOperationsInput | string
    source?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageAltTextHistoryCreateManyInput = {
    id?: string
    shop: string
    fileId: string
    previousAltText?: string | null
    newAltText: string
    source?: string
    createdAt?: Date | string
  }

  export type ImageAltTextHistoryUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    fileId?: StringFieldUpdateOperationsInput | string
    previousAltText?: NullableStringFieldUpdateOperationsInput | string | null
    newAltText?: StringFieldUpdateOperationsInput | string
    source?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageAltTextHistoryUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shop?: StringFieldUpdateOperationsInput | string
    fileId?: StringFieldUpdateOperationsInput | string
    previousAltText?: NullableStringFieldUpdateOperationsInput | string | null
    newAltText?: StringFieldUpdateOperationsInput | string
    source?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SubscriptionCreateInput = {
    id?: string
    shopifySubscriptionId?: string | null
    plan?: $Enums.PlanTier
    status?: $Enums.SubscriptionStatus
    billingInterval?: string
    price?: number
    currency?: string
    currentPeriodEnd?: Date | string | null
    activatedAt?: Date | string | null
    cancelledAt?: Date | string | null
    pendingPlan?: $Enums.PlanTier | null
    pendingShopifySubscriptionId?: string | null
    shopifyEventUpdatedAt?: Date | string | null
    lastSyncedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    shop: ShopCreateNestedOneWithoutSubscriptionInput
  }

  export type SubscriptionUncheckedCreateInput = {
    id?: string
    shopId: string
    shopifySubscriptionId?: string | null
    plan?: $Enums.PlanTier
    status?: $Enums.SubscriptionStatus
    billingInterval?: string
    price?: number
    currency?: string
    currentPeriodEnd?: Date | string | null
    activatedAt?: Date | string | null
    cancelledAt?: Date | string | null
    pendingPlan?: $Enums.PlanTier | null
    pendingShopifySubscriptionId?: string | null
    shopifyEventUpdatedAt?: Date | string | null
    lastSyncedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type SubscriptionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: EnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier
    status?: EnumSubscriptionStatusFieldUpdateOperationsInput | $Enums.SubscriptionStatus
    billingInterval?: StringFieldUpdateOperationsInput | string
    price?: FloatFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    currentPeriodEnd?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    activatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    cancelledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    pendingPlan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    pendingShopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    shopifyEventUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    shop?: ShopUpdateOneRequiredWithoutSubscriptionNestedInput
  }

  export type SubscriptionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: EnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier
    status?: EnumSubscriptionStatusFieldUpdateOperationsInput | $Enums.SubscriptionStatus
    billingInterval?: StringFieldUpdateOperationsInput | string
    price?: FloatFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    currentPeriodEnd?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    activatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    cancelledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    pendingPlan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    pendingShopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    shopifyEventUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SubscriptionCreateManyInput = {
    id?: string
    shopId: string
    shopifySubscriptionId?: string | null
    plan?: $Enums.PlanTier
    status?: $Enums.SubscriptionStatus
    billingInterval?: string
    price?: number
    currency?: string
    currentPeriodEnd?: Date | string | null
    activatedAt?: Date | string | null
    cancelledAt?: Date | string | null
    pendingPlan?: $Enums.PlanTier | null
    pendingShopifySubscriptionId?: string | null
    shopifyEventUpdatedAt?: Date | string | null
    lastSyncedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type SubscriptionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: EnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier
    status?: EnumSubscriptionStatusFieldUpdateOperationsInput | $Enums.SubscriptionStatus
    billingInterval?: StringFieldUpdateOperationsInput | string
    price?: FloatFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    currentPeriodEnd?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    activatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    cancelledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    pendingPlan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    pendingShopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    shopifyEventUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SubscriptionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: EnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier
    status?: EnumSubscriptionStatusFieldUpdateOperationsInput | $Enums.SubscriptionStatus
    billingInterval?: StringFieldUpdateOperationsInput | string
    price?: FloatFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    currentPeriodEnd?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    activatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    cancelledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    pendingPlan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    pendingShopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    shopifyEventUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BillingEventCreateInput = {
    id?: string
    webhookDeliveryId?: string | null
    topic: string
    shopifySubscriptionId?: string | null
    plan?: $Enums.PlanTier | null
    status: string
    eventOccurredAt?: Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    shop: ShopCreateNestedOneWithoutBillingEventsInput
  }

  export type BillingEventUncheckedCreateInput = {
    id?: string
    shopId: string
    webhookDeliveryId?: string | null
    topic: string
    shopifySubscriptionId?: string | null
    plan?: $Enums.PlanTier | null
    status: string
    eventOccurredAt?: Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type BillingEventUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    webhookDeliveryId?: NullableStringFieldUpdateOperationsInput | string | null
    topic?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    status?: StringFieldUpdateOperationsInput | string
    eventOccurredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    shop?: ShopUpdateOneRequiredWithoutBillingEventsNestedInput
  }

  export type BillingEventUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    webhookDeliveryId?: NullableStringFieldUpdateOperationsInput | string | null
    topic?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    status?: StringFieldUpdateOperationsInput | string
    eventOccurredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BillingEventCreateManyInput = {
    id?: string
    shopId: string
    webhookDeliveryId?: string | null
    topic: string
    shopifySubscriptionId?: string | null
    plan?: $Enums.PlanTier | null
    status: string
    eventOccurredAt?: Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type BillingEventUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    webhookDeliveryId?: NullableStringFieldUpdateOperationsInput | string | null
    topic?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    status?: StringFieldUpdateOperationsInput | string
    eventOccurredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BillingEventUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    webhookDeliveryId?: NullableStringFieldUpdateOperationsInput | string | null
    topic?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    status?: StringFieldUpdateOperationsInput | string
    eventOccurredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type DateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type BoolNullableFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel> | null
    not?: NestedBoolNullableFilter<$PrismaModel> | boolean | null
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type BigIntNullableFilter<$PrismaModel = never> = {
    equals?: bigint | number | BigIntFieldRefInput<$PrismaModel> | null
    in?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel> | null
    notIn?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel> | null
    lt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    lte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    not?: NestedBigIntNullableFilter<$PrismaModel> | bigint | number | null
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type SessionCountOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    state?: SortOrder
    isOnline?: SortOrder
    scope?: SortOrder
    expires?: SortOrder
    accessToken?: SortOrder
    firstName?: SortOrder
    lastName?: SortOrder
    email?: SortOrder
    accountOwner?: SortOrder
    locale?: SortOrder
    collaborator?: SortOrder
    emailVerified?: SortOrder
    refreshToken?: SortOrder
    refreshTokenExpires?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    userId?: SortOrder
  }

  export type SessionAvgOrderByAggregateInput = {
    userId?: SortOrder
  }

  export type SessionMaxOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    state?: SortOrder
    isOnline?: SortOrder
    scope?: SortOrder
    expires?: SortOrder
    accessToken?: SortOrder
    firstName?: SortOrder
    lastName?: SortOrder
    email?: SortOrder
    accountOwner?: SortOrder
    locale?: SortOrder
    collaborator?: SortOrder
    emailVerified?: SortOrder
    refreshToken?: SortOrder
    refreshTokenExpires?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    userId?: SortOrder
  }

  export type SessionMinOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    state?: SortOrder
    isOnline?: SortOrder
    scope?: SortOrder
    expires?: SortOrder
    accessToken?: SortOrder
    firstName?: SortOrder
    lastName?: SortOrder
    email?: SortOrder
    accountOwner?: SortOrder
    locale?: SortOrder
    collaborator?: SortOrder
    emailVerified?: SortOrder
    refreshToken?: SortOrder
    refreshTokenExpires?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    userId?: SortOrder
  }

  export type SessionSumOrderByAggregateInput = {
    userId?: SortOrder
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type DateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type BoolNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel> | null
    not?: NestedBoolNullableWithAggregatesFilter<$PrismaModel> | boolean | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedBoolNullableFilter<$PrismaModel>
    _max?: NestedBoolNullableFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type BigIntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: bigint | number | BigIntFieldRefInput<$PrismaModel> | null
    in?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel> | null
    notIn?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel> | null
    lt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    lte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    not?: NestedBigIntNullableWithAggregatesFilter<$PrismaModel> | bigint | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedBigIntNullableFilter<$PrismaModel>
    _min?: NestedBigIntNullableFilter<$PrismaModel>
    _max?: NestedBigIntNullableFilter<$PrismaModel>
  }

  export type ImageListRelationFilter = {
    every?: ImageWhereInput
    some?: ImageWhereInput
    none?: ImageWhereInput
  }

  export type OptimizationJobListRelationFilter = {
    every?: OptimizationJobWhereInput
    some?: OptimizationJobWhereInput
    none?: OptimizationJobWhereInput
  }

  export type ProductListRelationFilter = {
    every?: ProductWhereInput
    some?: ProductWhereInput
    none?: ProductWhereInput
  }

  export type ShopSettingsNullableScalarRelationFilter = {
    is?: ShopSettingsWhereInput | null
    isNot?: ShopSettingsWhereInput | null
  }

  export type SubscriptionNullableScalarRelationFilter = {
    is?: SubscriptionWhereInput | null
    isNot?: SubscriptionWhereInput | null
  }

  export type BillingEventListRelationFilter = {
    every?: BillingEventWhereInput
    some?: BillingEventWhereInput
    none?: BillingEventWhereInput
  }

  export type ImageOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type OptimizationJobOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ProductOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type BillingEventOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ShopCountOrderByAggregateInput = {
    id?: SortOrder
    shopifyDomain?: SortOrder
    shopifyShopId?: SortOrder
    name?: SortOrder
    email?: SortOrder
    currencyCode?: SortOrder
    timezone?: SortOrder
    installed?: SortOrder
    installedAt?: SortOrder
    uninstalledAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ShopMaxOrderByAggregateInput = {
    id?: SortOrder
    shopifyDomain?: SortOrder
    shopifyShopId?: SortOrder
    name?: SortOrder
    email?: SortOrder
    currencyCode?: SortOrder
    timezone?: SortOrder
    installed?: SortOrder
    installedAt?: SortOrder
    uninstalledAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ShopMinOrderByAggregateInput = {
    id?: SortOrder
    shopifyDomain?: SortOrder
    shopifyShopId?: SortOrder
    name?: SortOrder
    email?: SortOrder
    currencyCode?: SortOrder
    timezone?: SortOrder
    installed?: SortOrder
    installedAt?: SortOrder
    uninstalledAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type ShopScalarRelationFilter = {
    is?: ShopWhereInput
    isNot?: ShopWhereInput
  }

  export type ProductShopIdShopifyProductIdCompoundUniqueInput = {
    shopId: string
    shopifyProductId: string
  }

  export type ProductCountOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    shopifyProductId?: SortOrder
    title?: SortOrder
    handle?: SortOrder
    status?: SortOrder
    vendor?: SortOrder
    productType?: SortOrder
    lastSyncedAt?: SortOrder
    imageCount?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ProductAvgOrderByAggregateInput = {
    imageCount?: SortOrder
  }

  export type ProductMaxOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    shopifyProductId?: SortOrder
    title?: SortOrder
    handle?: SortOrder
    status?: SortOrder
    vendor?: SortOrder
    productType?: SortOrder
    lastSyncedAt?: SortOrder
    imageCount?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ProductMinOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    shopifyProductId?: SortOrder
    title?: SortOrder
    handle?: SortOrder
    status?: SortOrder
    vendor?: SortOrder
    productType?: SortOrder
    lastSyncedAt?: SortOrder
    imageCount?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ProductSumOrderByAggregateInput = {
    imageCount?: SortOrder
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type IntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type FloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type EnumImageStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageStatus | EnumImageStatusFieldRefInput<$PrismaModel>
    in?: $Enums.ImageStatus[] | ListEnumImageStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.ImageStatus[] | ListEnumImageStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumImageStatusFilter<$PrismaModel> | $Enums.ImageStatus
  }

  export type ProductScalarRelationFilter = {
    is?: ProductWhereInput
    isNot?: ProductWhereInput
  }

  export type ImageShopIdShopifyImageIdCompoundUniqueInput = {
    shopId: string
    shopifyImageId: string
  }

  export type ImageCountOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    productId?: SortOrder
    shopifyImageId?: SortOrder
    shopifyMediaId?: SortOrder
    originalUrl?: SortOrder
    originalFileName?: SortOrder
    originalFormat?: SortOrder
    originalWidth?: SortOrder
    originalHeight?: SortOrder
    originalSizeBytes?: SortOrder
    optimizedUrl?: SortOrder
    optimizedFileName?: SortOrder
    optimizedFormat?: SortOrder
    optimizedWidth?: SortOrder
    optimizedHeight?: SortOrder
    optimizedSizeBytes?: SortOrder
    compressionPercent?: SortOrder
    savedBytes?: SortOrder
    status?: SortOrder
    optimizedAt?: SortOrder
    lastError?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageAvgOrderByAggregateInput = {
    originalWidth?: SortOrder
    originalHeight?: SortOrder
    originalSizeBytes?: SortOrder
    optimizedWidth?: SortOrder
    optimizedHeight?: SortOrder
    optimizedSizeBytes?: SortOrder
    compressionPercent?: SortOrder
    savedBytes?: SortOrder
  }

  export type ImageMaxOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    productId?: SortOrder
    shopifyImageId?: SortOrder
    shopifyMediaId?: SortOrder
    originalUrl?: SortOrder
    originalFileName?: SortOrder
    originalFormat?: SortOrder
    originalWidth?: SortOrder
    originalHeight?: SortOrder
    originalSizeBytes?: SortOrder
    optimizedUrl?: SortOrder
    optimizedFileName?: SortOrder
    optimizedFormat?: SortOrder
    optimizedWidth?: SortOrder
    optimizedHeight?: SortOrder
    optimizedSizeBytes?: SortOrder
    compressionPercent?: SortOrder
    savedBytes?: SortOrder
    status?: SortOrder
    optimizedAt?: SortOrder
    lastError?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageMinOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    productId?: SortOrder
    shopifyImageId?: SortOrder
    shopifyMediaId?: SortOrder
    originalUrl?: SortOrder
    originalFileName?: SortOrder
    originalFormat?: SortOrder
    originalWidth?: SortOrder
    originalHeight?: SortOrder
    originalSizeBytes?: SortOrder
    optimizedUrl?: SortOrder
    optimizedFileName?: SortOrder
    optimizedFormat?: SortOrder
    optimizedWidth?: SortOrder
    optimizedHeight?: SortOrder
    optimizedSizeBytes?: SortOrder
    compressionPercent?: SortOrder
    savedBytes?: SortOrder
    status?: SortOrder
    optimizedAt?: SortOrder
    lastError?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageSumOrderByAggregateInput = {
    originalWidth?: SortOrder
    originalHeight?: SortOrder
    originalSizeBytes?: SortOrder
    optimizedWidth?: SortOrder
    optimizedHeight?: SortOrder
    optimizedSizeBytes?: SortOrder
    compressionPercent?: SortOrder
    savedBytes?: SortOrder
  }

  export type IntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type FloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
  }

  export type EnumImageStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageStatus | EnumImageStatusFieldRefInput<$PrismaModel>
    in?: $Enums.ImageStatus[] | ListEnumImageStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.ImageStatus[] | ListEnumImageStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumImageStatusWithAggregatesFilter<$PrismaModel> | $Enums.ImageStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumImageStatusFilter<$PrismaModel>
    _max?: NestedEnumImageStatusFilter<$PrismaModel>
  }

  export type EnumJobStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.JobStatus | EnumJobStatusFieldRefInput<$PrismaModel>
    in?: $Enums.JobStatus[] | ListEnumJobStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.JobStatus[] | ListEnumJobStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumJobStatusFilter<$PrismaModel> | $Enums.JobStatus
  }

  export type ImageScalarRelationFilter = {
    is?: ImageWhereInput
    isNot?: ImageWhereInput
  }

  export type OptimizationJobCountOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    productId?: SortOrder
    imageId?: SortOrder
    status?: SortOrder
    targetFormat?: SortOrder
    quality?: SortOrder
    startedAt?: SortOrder
    completedAt?: SortOrder
    originalSizeBytes?: SortOrder
    optimizedSizeBytes?: SortOrder
    savedBytes?: SortOrder
    compressionPercent?: SortOrder
    errorMessage?: SortOrder
    retryCount?: SortOrder
    workerId?: SortOrder
    leaseToken?: SortOrder
    leaseExpiresAt?: SortOrder
    heartbeatAt?: SortOrder
    nextRunAt?: SortOrder
    maxRetries?: SortOrder
    lastErrorAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type OptimizationJobAvgOrderByAggregateInput = {
    quality?: SortOrder
    originalSizeBytes?: SortOrder
    optimizedSizeBytes?: SortOrder
    savedBytes?: SortOrder
    compressionPercent?: SortOrder
    retryCount?: SortOrder
    maxRetries?: SortOrder
  }

  export type OptimizationJobMaxOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    productId?: SortOrder
    imageId?: SortOrder
    status?: SortOrder
    targetFormat?: SortOrder
    quality?: SortOrder
    startedAt?: SortOrder
    completedAt?: SortOrder
    originalSizeBytes?: SortOrder
    optimizedSizeBytes?: SortOrder
    savedBytes?: SortOrder
    compressionPercent?: SortOrder
    errorMessage?: SortOrder
    retryCount?: SortOrder
    workerId?: SortOrder
    leaseToken?: SortOrder
    leaseExpiresAt?: SortOrder
    heartbeatAt?: SortOrder
    nextRunAt?: SortOrder
    maxRetries?: SortOrder
    lastErrorAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type OptimizationJobMinOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    productId?: SortOrder
    imageId?: SortOrder
    status?: SortOrder
    targetFormat?: SortOrder
    quality?: SortOrder
    startedAt?: SortOrder
    completedAt?: SortOrder
    originalSizeBytes?: SortOrder
    optimizedSizeBytes?: SortOrder
    savedBytes?: SortOrder
    compressionPercent?: SortOrder
    errorMessage?: SortOrder
    retryCount?: SortOrder
    workerId?: SortOrder
    leaseToken?: SortOrder
    leaseExpiresAt?: SortOrder
    heartbeatAt?: SortOrder
    nextRunAt?: SortOrder
    maxRetries?: SortOrder
    lastErrorAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type OptimizationJobSumOrderByAggregateInput = {
    quality?: SortOrder
    originalSizeBytes?: SortOrder
    optimizedSizeBytes?: SortOrder
    savedBytes?: SortOrder
    compressionPercent?: SortOrder
    retryCount?: SortOrder
    maxRetries?: SortOrder
  }

  export type EnumJobStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.JobStatus | EnumJobStatusFieldRefInput<$PrismaModel>
    in?: $Enums.JobStatus[] | ListEnumJobStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.JobStatus[] | ListEnumJobStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumJobStatusWithAggregatesFilter<$PrismaModel> | $Enums.JobStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumJobStatusFilter<$PrismaModel>
    _max?: NestedEnumJobStatusFilter<$PrismaModel>
  }

  export type ShopSettingsCountOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    autoOptimize?: SortOrder
    enableWebP?: SortOrder
    enableAvif?: SortOrder
    compressionQuality?: SortOrder
    enableResize?: SortOrder
    maxWidth?: SortOrder
    maxHeight?: SortOrder
    enableAiAltText?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ShopSettingsAvgOrderByAggregateInput = {
    compressionQuality?: SortOrder
    maxWidth?: SortOrder
    maxHeight?: SortOrder
  }

  export type ShopSettingsMaxOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    autoOptimize?: SortOrder
    enableWebP?: SortOrder
    enableAvif?: SortOrder
    compressionQuality?: SortOrder
    enableResize?: SortOrder
    maxWidth?: SortOrder
    maxHeight?: SortOrder
    enableAiAltText?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ShopSettingsMinOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    autoOptimize?: SortOrder
    enableWebP?: SortOrder
    enableAvif?: SortOrder
    compressionQuality?: SortOrder
    enableResize?: SortOrder
    maxWidth?: SortOrder
    maxHeight?: SortOrder
    enableAiAltText?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ShopSettingsSumOrderByAggregateInput = {
    compressionQuality?: SortOrder
    maxWidth?: SortOrder
    maxHeight?: SortOrder
  }

  export type FloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type EnumOptimizationRecordStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.OptimizationRecordStatus | EnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    in?: $Enums.OptimizationRecordStatus[] | ListEnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.OptimizationRecordStatus[] | ListEnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumOptimizationRecordStatusFilter<$PrismaModel> | $Enums.OptimizationRecordStatus
  }

  export type ImageOptimizationShopFileIdCompoundUniqueInput = {
    shop: string
    fileId: string
  }

  export type ImageOptimizationCountOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    fileId?: SortOrder
    originalFileName?: SortOrder
    optimizedFileName?: SortOrder
    originalUrl?: SortOrder
    optimizedUrl?: SortOrder
    originalSize?: SortOrder
    optimizedSize?: SortOrder
    savedBytes?: SortOrder
    savedPercentage?: SortOrder
    originalFormat?: SortOrder
    optimizedFormat?: SortOrder
    originalWidth?: SortOrder
    originalHeight?: SortOrder
    optimizedWidth?: SortOrder
    optimizedHeight?: SortOrder
    status?: SortOrder
    errorMessage?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageOptimizationAvgOrderByAggregateInput = {
    originalSize?: SortOrder
    optimizedSize?: SortOrder
    savedBytes?: SortOrder
    savedPercentage?: SortOrder
    originalWidth?: SortOrder
    originalHeight?: SortOrder
    optimizedWidth?: SortOrder
    optimizedHeight?: SortOrder
  }

  export type ImageOptimizationMaxOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    fileId?: SortOrder
    originalFileName?: SortOrder
    optimizedFileName?: SortOrder
    originalUrl?: SortOrder
    optimizedUrl?: SortOrder
    originalSize?: SortOrder
    optimizedSize?: SortOrder
    savedBytes?: SortOrder
    savedPercentage?: SortOrder
    originalFormat?: SortOrder
    optimizedFormat?: SortOrder
    originalWidth?: SortOrder
    originalHeight?: SortOrder
    optimizedWidth?: SortOrder
    optimizedHeight?: SortOrder
    status?: SortOrder
    errorMessage?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageOptimizationMinOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    fileId?: SortOrder
    originalFileName?: SortOrder
    optimizedFileName?: SortOrder
    originalUrl?: SortOrder
    optimizedUrl?: SortOrder
    originalSize?: SortOrder
    optimizedSize?: SortOrder
    savedBytes?: SortOrder
    savedPercentage?: SortOrder
    originalFormat?: SortOrder
    optimizedFormat?: SortOrder
    originalWidth?: SortOrder
    originalHeight?: SortOrder
    optimizedWidth?: SortOrder
    optimizedHeight?: SortOrder
    status?: SortOrder
    errorMessage?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ImageOptimizationSumOrderByAggregateInput = {
    originalSize?: SortOrder
    optimizedSize?: SortOrder
    savedBytes?: SortOrder
    savedPercentage?: SortOrder
    originalWidth?: SortOrder
    originalHeight?: SortOrder
    optimizedWidth?: SortOrder
    optimizedHeight?: SortOrder
  }

  export type FloatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedFloatFilter<$PrismaModel>
    _min?: NestedFloatFilter<$PrismaModel>
    _max?: NestedFloatFilter<$PrismaModel>
  }

  export type EnumOptimizationRecordStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.OptimizationRecordStatus | EnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    in?: $Enums.OptimizationRecordStatus[] | ListEnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.OptimizationRecordStatus[] | ListEnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumOptimizationRecordStatusWithAggregatesFilter<$PrismaModel> | $Enums.OptimizationRecordStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumOptimizationRecordStatusFilter<$PrismaModel>
    _max?: NestedEnumOptimizationRecordStatusFilter<$PrismaModel>
  }

  export type OptimizationSettingsCountOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    outputFormat?: SortOrder
    compressionQuality?: SortOrder
    preserveDimensions?: SortOrder
    skipLargerFiles?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type OptimizationSettingsAvgOrderByAggregateInput = {
    compressionQuality?: SortOrder
  }

  export type OptimizationSettingsMaxOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    outputFormat?: SortOrder
    compressionQuality?: SortOrder
    preserveDimensions?: SortOrder
    skipLargerFiles?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type OptimizationSettingsMinOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    outputFormat?: SortOrder
    compressionQuality?: SortOrder
    preserveDimensions?: SortOrder
    skipLargerFiles?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type OptimizationSettingsSumOrderByAggregateInput = {
    compressionQuality?: SortOrder
  }

  export type ImageAltTextHistoryCountOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    fileId?: SortOrder
    previousAltText?: SortOrder
    newAltText?: SortOrder
    source?: SortOrder
    createdAt?: SortOrder
  }

  export type ImageAltTextHistoryMaxOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    fileId?: SortOrder
    previousAltText?: SortOrder
    newAltText?: SortOrder
    source?: SortOrder
    createdAt?: SortOrder
  }

  export type ImageAltTextHistoryMinOrderByAggregateInput = {
    id?: SortOrder
    shop?: SortOrder
    fileId?: SortOrder
    previousAltText?: SortOrder
    newAltText?: SortOrder
    source?: SortOrder
    createdAt?: SortOrder
  }

  export type EnumPlanTierFilter<$PrismaModel = never> = {
    equals?: $Enums.PlanTier | EnumPlanTierFieldRefInput<$PrismaModel>
    in?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel>
    notIn?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel>
    not?: NestedEnumPlanTierFilter<$PrismaModel> | $Enums.PlanTier
  }

  export type EnumSubscriptionStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.SubscriptionStatus | EnumSubscriptionStatusFieldRefInput<$PrismaModel>
    in?: $Enums.SubscriptionStatus[] | ListEnumSubscriptionStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.SubscriptionStatus[] | ListEnumSubscriptionStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumSubscriptionStatusFilter<$PrismaModel> | $Enums.SubscriptionStatus
  }

  export type EnumPlanTierNullableFilter<$PrismaModel = never> = {
    equals?: $Enums.PlanTier | EnumPlanTierFieldRefInput<$PrismaModel> | null
    in?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel> | null
    notIn?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel> | null
    not?: NestedEnumPlanTierNullableFilter<$PrismaModel> | $Enums.PlanTier | null
  }

  export type SubscriptionCountOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    shopifySubscriptionId?: SortOrder
    plan?: SortOrder
    status?: SortOrder
    billingInterval?: SortOrder
    price?: SortOrder
    currency?: SortOrder
    currentPeriodEnd?: SortOrder
    activatedAt?: SortOrder
    cancelledAt?: SortOrder
    pendingPlan?: SortOrder
    pendingShopifySubscriptionId?: SortOrder
    shopifyEventUpdatedAt?: SortOrder
    lastSyncedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type SubscriptionAvgOrderByAggregateInput = {
    price?: SortOrder
  }

  export type SubscriptionMaxOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    shopifySubscriptionId?: SortOrder
    plan?: SortOrder
    status?: SortOrder
    billingInterval?: SortOrder
    price?: SortOrder
    currency?: SortOrder
    currentPeriodEnd?: SortOrder
    activatedAt?: SortOrder
    cancelledAt?: SortOrder
    pendingPlan?: SortOrder
    pendingShopifySubscriptionId?: SortOrder
    shopifyEventUpdatedAt?: SortOrder
    lastSyncedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type SubscriptionMinOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    shopifySubscriptionId?: SortOrder
    plan?: SortOrder
    status?: SortOrder
    billingInterval?: SortOrder
    price?: SortOrder
    currency?: SortOrder
    currentPeriodEnd?: SortOrder
    activatedAt?: SortOrder
    cancelledAt?: SortOrder
    pendingPlan?: SortOrder
    pendingShopifySubscriptionId?: SortOrder
    shopifyEventUpdatedAt?: SortOrder
    lastSyncedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type SubscriptionSumOrderByAggregateInput = {
    price?: SortOrder
  }

  export type EnumPlanTierWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.PlanTier | EnumPlanTierFieldRefInput<$PrismaModel>
    in?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel>
    notIn?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel>
    not?: NestedEnumPlanTierWithAggregatesFilter<$PrismaModel> | $Enums.PlanTier
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumPlanTierFilter<$PrismaModel>
    _max?: NestedEnumPlanTierFilter<$PrismaModel>
  }

  export type EnumSubscriptionStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.SubscriptionStatus | EnumSubscriptionStatusFieldRefInput<$PrismaModel>
    in?: $Enums.SubscriptionStatus[] | ListEnumSubscriptionStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.SubscriptionStatus[] | ListEnumSubscriptionStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumSubscriptionStatusWithAggregatesFilter<$PrismaModel> | $Enums.SubscriptionStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumSubscriptionStatusFilter<$PrismaModel>
    _max?: NestedEnumSubscriptionStatusFilter<$PrismaModel>
  }

  export type EnumPlanTierNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.PlanTier | EnumPlanTierFieldRefInput<$PrismaModel> | null
    in?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel> | null
    notIn?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel> | null
    not?: NestedEnumPlanTierNullableWithAggregatesFilter<$PrismaModel> | $Enums.PlanTier | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedEnumPlanTierNullableFilter<$PrismaModel>
    _max?: NestedEnumPlanTierNullableFilter<$PrismaModel>
  }
  export type JsonNullableFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonNullableFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonNullableFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableFilterBase<$PrismaModel>>, 'path'>>

  export type JsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type BillingEventCountOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    webhookDeliveryId?: SortOrder
    topic?: SortOrder
    shopifySubscriptionId?: SortOrder
    plan?: SortOrder
    status?: SortOrder
    eventOccurredAt?: SortOrder
    payloadSummary?: SortOrder
    createdAt?: SortOrder
  }

  export type BillingEventMaxOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    webhookDeliveryId?: SortOrder
    topic?: SortOrder
    shopifySubscriptionId?: SortOrder
    plan?: SortOrder
    status?: SortOrder
    eventOccurredAt?: SortOrder
    createdAt?: SortOrder
  }

  export type BillingEventMinOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    webhookDeliveryId?: SortOrder
    topic?: SortOrder
    shopifySubscriptionId?: SortOrder
    plan?: SortOrder
    status?: SortOrder
    eventOccurredAt?: SortOrder
    createdAt?: SortOrder
  }
  export type JsonNullableWithAggregatesFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, 'path'>>

  export type JsonNullableWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedJsonNullableFilter<$PrismaModel>
    _max?: NestedJsonNullableFilter<$PrismaModel>
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type NullableBoolFieldUpdateOperationsInput = {
    set?: boolean | null
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type NullableBigIntFieldUpdateOperationsInput = {
    set?: bigint | number | null
    increment?: bigint | number
    decrement?: bigint | number
    multiply?: bigint | number
    divide?: bigint | number
  }

  export type ImageCreateNestedManyWithoutShopInput = {
    create?: XOR<ImageCreateWithoutShopInput, ImageUncheckedCreateWithoutShopInput> | ImageCreateWithoutShopInput[] | ImageUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ImageCreateOrConnectWithoutShopInput | ImageCreateOrConnectWithoutShopInput[]
    createMany?: ImageCreateManyShopInputEnvelope
    connect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
  }

  export type OptimizationJobCreateNestedManyWithoutShopInput = {
    create?: XOR<OptimizationJobCreateWithoutShopInput, OptimizationJobUncheckedCreateWithoutShopInput> | OptimizationJobCreateWithoutShopInput[] | OptimizationJobUncheckedCreateWithoutShopInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutShopInput | OptimizationJobCreateOrConnectWithoutShopInput[]
    createMany?: OptimizationJobCreateManyShopInputEnvelope
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
  }

  export type ProductCreateNestedManyWithoutShopInput = {
    create?: XOR<ProductCreateWithoutShopInput, ProductUncheckedCreateWithoutShopInput> | ProductCreateWithoutShopInput[] | ProductUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ProductCreateOrConnectWithoutShopInput | ProductCreateOrConnectWithoutShopInput[]
    createMany?: ProductCreateManyShopInputEnvelope
    connect?: ProductWhereUniqueInput | ProductWhereUniqueInput[]
  }

  export type ShopSettingsCreateNestedOneWithoutShopInput = {
    create?: XOR<ShopSettingsCreateWithoutShopInput, ShopSettingsUncheckedCreateWithoutShopInput>
    connectOrCreate?: ShopSettingsCreateOrConnectWithoutShopInput
    connect?: ShopSettingsWhereUniqueInput
  }

  export type SubscriptionCreateNestedOneWithoutShopInput = {
    create?: XOR<SubscriptionCreateWithoutShopInput, SubscriptionUncheckedCreateWithoutShopInput>
    connectOrCreate?: SubscriptionCreateOrConnectWithoutShopInput
    connect?: SubscriptionWhereUniqueInput
  }

  export type BillingEventCreateNestedManyWithoutShopInput = {
    create?: XOR<BillingEventCreateWithoutShopInput, BillingEventUncheckedCreateWithoutShopInput> | BillingEventCreateWithoutShopInput[] | BillingEventUncheckedCreateWithoutShopInput[]
    connectOrCreate?: BillingEventCreateOrConnectWithoutShopInput | BillingEventCreateOrConnectWithoutShopInput[]
    createMany?: BillingEventCreateManyShopInputEnvelope
    connect?: BillingEventWhereUniqueInput | BillingEventWhereUniqueInput[]
  }

  export type ImageUncheckedCreateNestedManyWithoutShopInput = {
    create?: XOR<ImageCreateWithoutShopInput, ImageUncheckedCreateWithoutShopInput> | ImageCreateWithoutShopInput[] | ImageUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ImageCreateOrConnectWithoutShopInput | ImageCreateOrConnectWithoutShopInput[]
    createMany?: ImageCreateManyShopInputEnvelope
    connect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
  }

  export type OptimizationJobUncheckedCreateNestedManyWithoutShopInput = {
    create?: XOR<OptimizationJobCreateWithoutShopInput, OptimizationJobUncheckedCreateWithoutShopInput> | OptimizationJobCreateWithoutShopInput[] | OptimizationJobUncheckedCreateWithoutShopInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutShopInput | OptimizationJobCreateOrConnectWithoutShopInput[]
    createMany?: OptimizationJobCreateManyShopInputEnvelope
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
  }

  export type ProductUncheckedCreateNestedManyWithoutShopInput = {
    create?: XOR<ProductCreateWithoutShopInput, ProductUncheckedCreateWithoutShopInput> | ProductCreateWithoutShopInput[] | ProductUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ProductCreateOrConnectWithoutShopInput | ProductCreateOrConnectWithoutShopInput[]
    createMany?: ProductCreateManyShopInputEnvelope
    connect?: ProductWhereUniqueInput | ProductWhereUniqueInput[]
  }

  export type ShopSettingsUncheckedCreateNestedOneWithoutShopInput = {
    create?: XOR<ShopSettingsCreateWithoutShopInput, ShopSettingsUncheckedCreateWithoutShopInput>
    connectOrCreate?: ShopSettingsCreateOrConnectWithoutShopInput
    connect?: ShopSettingsWhereUniqueInput
  }

  export type SubscriptionUncheckedCreateNestedOneWithoutShopInput = {
    create?: XOR<SubscriptionCreateWithoutShopInput, SubscriptionUncheckedCreateWithoutShopInput>
    connectOrCreate?: SubscriptionCreateOrConnectWithoutShopInput
    connect?: SubscriptionWhereUniqueInput
  }

  export type BillingEventUncheckedCreateNestedManyWithoutShopInput = {
    create?: XOR<BillingEventCreateWithoutShopInput, BillingEventUncheckedCreateWithoutShopInput> | BillingEventCreateWithoutShopInput[] | BillingEventUncheckedCreateWithoutShopInput[]
    connectOrCreate?: BillingEventCreateOrConnectWithoutShopInput | BillingEventCreateOrConnectWithoutShopInput[]
    createMany?: BillingEventCreateManyShopInputEnvelope
    connect?: BillingEventWhereUniqueInput | BillingEventWhereUniqueInput[]
  }

  export type ImageUpdateManyWithoutShopNestedInput = {
    create?: XOR<ImageCreateWithoutShopInput, ImageUncheckedCreateWithoutShopInput> | ImageCreateWithoutShopInput[] | ImageUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ImageCreateOrConnectWithoutShopInput | ImageCreateOrConnectWithoutShopInput[]
    upsert?: ImageUpsertWithWhereUniqueWithoutShopInput | ImageUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: ImageCreateManyShopInputEnvelope
    set?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    disconnect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    delete?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    connect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    update?: ImageUpdateWithWhereUniqueWithoutShopInput | ImageUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: ImageUpdateManyWithWhereWithoutShopInput | ImageUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: ImageScalarWhereInput | ImageScalarWhereInput[]
  }

  export type OptimizationJobUpdateManyWithoutShopNestedInput = {
    create?: XOR<OptimizationJobCreateWithoutShopInput, OptimizationJobUncheckedCreateWithoutShopInput> | OptimizationJobCreateWithoutShopInput[] | OptimizationJobUncheckedCreateWithoutShopInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutShopInput | OptimizationJobCreateOrConnectWithoutShopInput[]
    upsert?: OptimizationJobUpsertWithWhereUniqueWithoutShopInput | OptimizationJobUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: OptimizationJobCreateManyShopInputEnvelope
    set?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    disconnect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    delete?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    update?: OptimizationJobUpdateWithWhereUniqueWithoutShopInput | OptimizationJobUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: OptimizationJobUpdateManyWithWhereWithoutShopInput | OptimizationJobUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: OptimizationJobScalarWhereInput | OptimizationJobScalarWhereInput[]
  }

  export type ProductUpdateManyWithoutShopNestedInput = {
    create?: XOR<ProductCreateWithoutShopInput, ProductUncheckedCreateWithoutShopInput> | ProductCreateWithoutShopInput[] | ProductUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ProductCreateOrConnectWithoutShopInput | ProductCreateOrConnectWithoutShopInput[]
    upsert?: ProductUpsertWithWhereUniqueWithoutShopInput | ProductUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: ProductCreateManyShopInputEnvelope
    set?: ProductWhereUniqueInput | ProductWhereUniqueInput[]
    disconnect?: ProductWhereUniqueInput | ProductWhereUniqueInput[]
    delete?: ProductWhereUniqueInput | ProductWhereUniqueInput[]
    connect?: ProductWhereUniqueInput | ProductWhereUniqueInput[]
    update?: ProductUpdateWithWhereUniqueWithoutShopInput | ProductUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: ProductUpdateManyWithWhereWithoutShopInput | ProductUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: ProductScalarWhereInput | ProductScalarWhereInput[]
  }

  export type ShopSettingsUpdateOneWithoutShopNestedInput = {
    create?: XOR<ShopSettingsCreateWithoutShopInput, ShopSettingsUncheckedCreateWithoutShopInput>
    connectOrCreate?: ShopSettingsCreateOrConnectWithoutShopInput
    upsert?: ShopSettingsUpsertWithoutShopInput
    disconnect?: ShopSettingsWhereInput | boolean
    delete?: ShopSettingsWhereInput | boolean
    connect?: ShopSettingsWhereUniqueInput
    update?: XOR<XOR<ShopSettingsUpdateToOneWithWhereWithoutShopInput, ShopSettingsUpdateWithoutShopInput>, ShopSettingsUncheckedUpdateWithoutShopInput>
  }

  export type SubscriptionUpdateOneWithoutShopNestedInput = {
    create?: XOR<SubscriptionCreateWithoutShopInput, SubscriptionUncheckedCreateWithoutShopInput>
    connectOrCreate?: SubscriptionCreateOrConnectWithoutShopInput
    upsert?: SubscriptionUpsertWithoutShopInput
    disconnect?: SubscriptionWhereInput | boolean
    delete?: SubscriptionWhereInput | boolean
    connect?: SubscriptionWhereUniqueInput
    update?: XOR<XOR<SubscriptionUpdateToOneWithWhereWithoutShopInput, SubscriptionUpdateWithoutShopInput>, SubscriptionUncheckedUpdateWithoutShopInput>
  }

  export type BillingEventUpdateManyWithoutShopNestedInput = {
    create?: XOR<BillingEventCreateWithoutShopInput, BillingEventUncheckedCreateWithoutShopInput> | BillingEventCreateWithoutShopInput[] | BillingEventUncheckedCreateWithoutShopInput[]
    connectOrCreate?: BillingEventCreateOrConnectWithoutShopInput | BillingEventCreateOrConnectWithoutShopInput[]
    upsert?: BillingEventUpsertWithWhereUniqueWithoutShopInput | BillingEventUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: BillingEventCreateManyShopInputEnvelope
    set?: BillingEventWhereUniqueInput | BillingEventWhereUniqueInput[]
    disconnect?: BillingEventWhereUniqueInput | BillingEventWhereUniqueInput[]
    delete?: BillingEventWhereUniqueInput | BillingEventWhereUniqueInput[]
    connect?: BillingEventWhereUniqueInput | BillingEventWhereUniqueInput[]
    update?: BillingEventUpdateWithWhereUniqueWithoutShopInput | BillingEventUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: BillingEventUpdateManyWithWhereWithoutShopInput | BillingEventUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: BillingEventScalarWhereInput | BillingEventScalarWhereInput[]
  }

  export type ImageUncheckedUpdateManyWithoutShopNestedInput = {
    create?: XOR<ImageCreateWithoutShopInput, ImageUncheckedCreateWithoutShopInput> | ImageCreateWithoutShopInput[] | ImageUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ImageCreateOrConnectWithoutShopInput | ImageCreateOrConnectWithoutShopInput[]
    upsert?: ImageUpsertWithWhereUniqueWithoutShopInput | ImageUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: ImageCreateManyShopInputEnvelope
    set?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    disconnect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    delete?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    connect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    update?: ImageUpdateWithWhereUniqueWithoutShopInput | ImageUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: ImageUpdateManyWithWhereWithoutShopInput | ImageUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: ImageScalarWhereInput | ImageScalarWhereInput[]
  }

  export type OptimizationJobUncheckedUpdateManyWithoutShopNestedInput = {
    create?: XOR<OptimizationJobCreateWithoutShopInput, OptimizationJobUncheckedCreateWithoutShopInput> | OptimizationJobCreateWithoutShopInput[] | OptimizationJobUncheckedCreateWithoutShopInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutShopInput | OptimizationJobCreateOrConnectWithoutShopInput[]
    upsert?: OptimizationJobUpsertWithWhereUniqueWithoutShopInput | OptimizationJobUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: OptimizationJobCreateManyShopInputEnvelope
    set?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    disconnect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    delete?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    update?: OptimizationJobUpdateWithWhereUniqueWithoutShopInput | OptimizationJobUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: OptimizationJobUpdateManyWithWhereWithoutShopInput | OptimizationJobUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: OptimizationJobScalarWhereInput | OptimizationJobScalarWhereInput[]
  }

  export type ProductUncheckedUpdateManyWithoutShopNestedInput = {
    create?: XOR<ProductCreateWithoutShopInput, ProductUncheckedCreateWithoutShopInput> | ProductCreateWithoutShopInput[] | ProductUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ProductCreateOrConnectWithoutShopInput | ProductCreateOrConnectWithoutShopInput[]
    upsert?: ProductUpsertWithWhereUniqueWithoutShopInput | ProductUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: ProductCreateManyShopInputEnvelope
    set?: ProductWhereUniqueInput | ProductWhereUniqueInput[]
    disconnect?: ProductWhereUniqueInput | ProductWhereUniqueInput[]
    delete?: ProductWhereUniqueInput | ProductWhereUniqueInput[]
    connect?: ProductWhereUniqueInput | ProductWhereUniqueInput[]
    update?: ProductUpdateWithWhereUniqueWithoutShopInput | ProductUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: ProductUpdateManyWithWhereWithoutShopInput | ProductUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: ProductScalarWhereInput | ProductScalarWhereInput[]
  }

  export type ShopSettingsUncheckedUpdateOneWithoutShopNestedInput = {
    create?: XOR<ShopSettingsCreateWithoutShopInput, ShopSettingsUncheckedCreateWithoutShopInput>
    connectOrCreate?: ShopSettingsCreateOrConnectWithoutShopInput
    upsert?: ShopSettingsUpsertWithoutShopInput
    disconnect?: ShopSettingsWhereInput | boolean
    delete?: ShopSettingsWhereInput | boolean
    connect?: ShopSettingsWhereUniqueInput
    update?: XOR<XOR<ShopSettingsUpdateToOneWithWhereWithoutShopInput, ShopSettingsUpdateWithoutShopInput>, ShopSettingsUncheckedUpdateWithoutShopInput>
  }

  export type SubscriptionUncheckedUpdateOneWithoutShopNestedInput = {
    create?: XOR<SubscriptionCreateWithoutShopInput, SubscriptionUncheckedCreateWithoutShopInput>
    connectOrCreate?: SubscriptionCreateOrConnectWithoutShopInput
    upsert?: SubscriptionUpsertWithoutShopInput
    disconnect?: SubscriptionWhereInput | boolean
    delete?: SubscriptionWhereInput | boolean
    connect?: SubscriptionWhereUniqueInput
    update?: XOR<XOR<SubscriptionUpdateToOneWithWhereWithoutShopInput, SubscriptionUpdateWithoutShopInput>, SubscriptionUncheckedUpdateWithoutShopInput>
  }

  export type BillingEventUncheckedUpdateManyWithoutShopNestedInput = {
    create?: XOR<BillingEventCreateWithoutShopInput, BillingEventUncheckedCreateWithoutShopInput> | BillingEventCreateWithoutShopInput[] | BillingEventUncheckedCreateWithoutShopInput[]
    connectOrCreate?: BillingEventCreateOrConnectWithoutShopInput | BillingEventCreateOrConnectWithoutShopInput[]
    upsert?: BillingEventUpsertWithWhereUniqueWithoutShopInput | BillingEventUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: BillingEventCreateManyShopInputEnvelope
    set?: BillingEventWhereUniqueInput | BillingEventWhereUniqueInput[]
    disconnect?: BillingEventWhereUniqueInput | BillingEventWhereUniqueInput[]
    delete?: BillingEventWhereUniqueInput | BillingEventWhereUniqueInput[]
    connect?: BillingEventWhereUniqueInput | BillingEventWhereUniqueInput[]
    update?: BillingEventUpdateWithWhereUniqueWithoutShopInput | BillingEventUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: BillingEventUpdateManyWithWhereWithoutShopInput | BillingEventUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: BillingEventScalarWhereInput | BillingEventScalarWhereInput[]
  }

  export type ImageCreateNestedManyWithoutProductInput = {
    create?: XOR<ImageCreateWithoutProductInput, ImageUncheckedCreateWithoutProductInput> | ImageCreateWithoutProductInput[] | ImageUncheckedCreateWithoutProductInput[]
    connectOrCreate?: ImageCreateOrConnectWithoutProductInput | ImageCreateOrConnectWithoutProductInput[]
    createMany?: ImageCreateManyProductInputEnvelope
    connect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
  }

  export type OptimizationJobCreateNestedManyWithoutProductInput = {
    create?: XOR<OptimizationJobCreateWithoutProductInput, OptimizationJobUncheckedCreateWithoutProductInput> | OptimizationJobCreateWithoutProductInput[] | OptimizationJobUncheckedCreateWithoutProductInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutProductInput | OptimizationJobCreateOrConnectWithoutProductInput[]
    createMany?: OptimizationJobCreateManyProductInputEnvelope
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
  }

  export type ShopCreateNestedOneWithoutProductsInput = {
    create?: XOR<ShopCreateWithoutProductsInput, ShopUncheckedCreateWithoutProductsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutProductsInput
    connect?: ShopWhereUniqueInput
  }

  export type ImageUncheckedCreateNestedManyWithoutProductInput = {
    create?: XOR<ImageCreateWithoutProductInput, ImageUncheckedCreateWithoutProductInput> | ImageCreateWithoutProductInput[] | ImageUncheckedCreateWithoutProductInput[]
    connectOrCreate?: ImageCreateOrConnectWithoutProductInput | ImageCreateOrConnectWithoutProductInput[]
    createMany?: ImageCreateManyProductInputEnvelope
    connect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
  }

  export type OptimizationJobUncheckedCreateNestedManyWithoutProductInput = {
    create?: XOR<OptimizationJobCreateWithoutProductInput, OptimizationJobUncheckedCreateWithoutProductInput> | OptimizationJobCreateWithoutProductInput[] | OptimizationJobUncheckedCreateWithoutProductInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutProductInput | OptimizationJobCreateOrConnectWithoutProductInput[]
    createMany?: OptimizationJobCreateManyProductInputEnvelope
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type ImageUpdateManyWithoutProductNestedInput = {
    create?: XOR<ImageCreateWithoutProductInput, ImageUncheckedCreateWithoutProductInput> | ImageCreateWithoutProductInput[] | ImageUncheckedCreateWithoutProductInput[]
    connectOrCreate?: ImageCreateOrConnectWithoutProductInput | ImageCreateOrConnectWithoutProductInput[]
    upsert?: ImageUpsertWithWhereUniqueWithoutProductInput | ImageUpsertWithWhereUniqueWithoutProductInput[]
    createMany?: ImageCreateManyProductInputEnvelope
    set?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    disconnect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    delete?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    connect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    update?: ImageUpdateWithWhereUniqueWithoutProductInput | ImageUpdateWithWhereUniqueWithoutProductInput[]
    updateMany?: ImageUpdateManyWithWhereWithoutProductInput | ImageUpdateManyWithWhereWithoutProductInput[]
    deleteMany?: ImageScalarWhereInput | ImageScalarWhereInput[]
  }

  export type OptimizationJobUpdateManyWithoutProductNestedInput = {
    create?: XOR<OptimizationJobCreateWithoutProductInput, OptimizationJobUncheckedCreateWithoutProductInput> | OptimizationJobCreateWithoutProductInput[] | OptimizationJobUncheckedCreateWithoutProductInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutProductInput | OptimizationJobCreateOrConnectWithoutProductInput[]
    upsert?: OptimizationJobUpsertWithWhereUniqueWithoutProductInput | OptimizationJobUpsertWithWhereUniqueWithoutProductInput[]
    createMany?: OptimizationJobCreateManyProductInputEnvelope
    set?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    disconnect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    delete?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    update?: OptimizationJobUpdateWithWhereUniqueWithoutProductInput | OptimizationJobUpdateWithWhereUniqueWithoutProductInput[]
    updateMany?: OptimizationJobUpdateManyWithWhereWithoutProductInput | OptimizationJobUpdateManyWithWhereWithoutProductInput[]
    deleteMany?: OptimizationJobScalarWhereInput | OptimizationJobScalarWhereInput[]
  }

  export type ShopUpdateOneRequiredWithoutProductsNestedInput = {
    create?: XOR<ShopCreateWithoutProductsInput, ShopUncheckedCreateWithoutProductsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutProductsInput
    upsert?: ShopUpsertWithoutProductsInput
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutProductsInput, ShopUpdateWithoutProductsInput>, ShopUncheckedUpdateWithoutProductsInput>
  }

  export type ImageUncheckedUpdateManyWithoutProductNestedInput = {
    create?: XOR<ImageCreateWithoutProductInput, ImageUncheckedCreateWithoutProductInput> | ImageCreateWithoutProductInput[] | ImageUncheckedCreateWithoutProductInput[]
    connectOrCreate?: ImageCreateOrConnectWithoutProductInput | ImageCreateOrConnectWithoutProductInput[]
    upsert?: ImageUpsertWithWhereUniqueWithoutProductInput | ImageUpsertWithWhereUniqueWithoutProductInput[]
    createMany?: ImageCreateManyProductInputEnvelope
    set?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    disconnect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    delete?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    connect?: ImageWhereUniqueInput | ImageWhereUniqueInput[]
    update?: ImageUpdateWithWhereUniqueWithoutProductInput | ImageUpdateWithWhereUniqueWithoutProductInput[]
    updateMany?: ImageUpdateManyWithWhereWithoutProductInput | ImageUpdateManyWithWhereWithoutProductInput[]
    deleteMany?: ImageScalarWhereInput | ImageScalarWhereInput[]
  }

  export type OptimizationJobUncheckedUpdateManyWithoutProductNestedInput = {
    create?: XOR<OptimizationJobCreateWithoutProductInput, OptimizationJobUncheckedCreateWithoutProductInput> | OptimizationJobCreateWithoutProductInput[] | OptimizationJobUncheckedCreateWithoutProductInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutProductInput | OptimizationJobCreateOrConnectWithoutProductInput[]
    upsert?: OptimizationJobUpsertWithWhereUniqueWithoutProductInput | OptimizationJobUpsertWithWhereUniqueWithoutProductInput[]
    createMany?: OptimizationJobCreateManyProductInputEnvelope
    set?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    disconnect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    delete?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    update?: OptimizationJobUpdateWithWhereUniqueWithoutProductInput | OptimizationJobUpdateWithWhereUniqueWithoutProductInput[]
    updateMany?: OptimizationJobUpdateManyWithWhereWithoutProductInput | OptimizationJobUpdateManyWithWhereWithoutProductInput[]
    deleteMany?: OptimizationJobScalarWhereInput | OptimizationJobScalarWhereInput[]
  }

  export type ProductCreateNestedOneWithoutImagesInput = {
    create?: XOR<ProductCreateWithoutImagesInput, ProductUncheckedCreateWithoutImagesInput>
    connectOrCreate?: ProductCreateOrConnectWithoutImagesInput
    connect?: ProductWhereUniqueInput
  }

  export type ShopCreateNestedOneWithoutImagesInput = {
    create?: XOR<ShopCreateWithoutImagesInput, ShopUncheckedCreateWithoutImagesInput>
    connectOrCreate?: ShopCreateOrConnectWithoutImagesInput
    connect?: ShopWhereUniqueInput
  }

  export type OptimizationJobCreateNestedManyWithoutImageInput = {
    create?: XOR<OptimizationJobCreateWithoutImageInput, OptimizationJobUncheckedCreateWithoutImageInput> | OptimizationJobCreateWithoutImageInput[] | OptimizationJobUncheckedCreateWithoutImageInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutImageInput | OptimizationJobCreateOrConnectWithoutImageInput[]
    createMany?: OptimizationJobCreateManyImageInputEnvelope
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
  }

  export type OptimizationJobUncheckedCreateNestedManyWithoutImageInput = {
    create?: XOR<OptimizationJobCreateWithoutImageInput, OptimizationJobUncheckedCreateWithoutImageInput> | OptimizationJobCreateWithoutImageInput[] | OptimizationJobUncheckedCreateWithoutImageInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutImageInput | OptimizationJobCreateOrConnectWithoutImageInput[]
    createMany?: OptimizationJobCreateManyImageInputEnvelope
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
  }

  export type NullableIntFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type NullableFloatFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type EnumImageStatusFieldUpdateOperationsInput = {
    set?: $Enums.ImageStatus
  }

  export type ProductUpdateOneRequiredWithoutImagesNestedInput = {
    create?: XOR<ProductCreateWithoutImagesInput, ProductUncheckedCreateWithoutImagesInput>
    connectOrCreate?: ProductCreateOrConnectWithoutImagesInput
    upsert?: ProductUpsertWithoutImagesInput
    connect?: ProductWhereUniqueInput
    update?: XOR<XOR<ProductUpdateToOneWithWhereWithoutImagesInput, ProductUpdateWithoutImagesInput>, ProductUncheckedUpdateWithoutImagesInput>
  }

  export type ShopUpdateOneRequiredWithoutImagesNestedInput = {
    create?: XOR<ShopCreateWithoutImagesInput, ShopUncheckedCreateWithoutImagesInput>
    connectOrCreate?: ShopCreateOrConnectWithoutImagesInput
    upsert?: ShopUpsertWithoutImagesInput
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutImagesInput, ShopUpdateWithoutImagesInput>, ShopUncheckedUpdateWithoutImagesInput>
  }

  export type OptimizationJobUpdateManyWithoutImageNestedInput = {
    create?: XOR<OptimizationJobCreateWithoutImageInput, OptimizationJobUncheckedCreateWithoutImageInput> | OptimizationJobCreateWithoutImageInput[] | OptimizationJobUncheckedCreateWithoutImageInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutImageInput | OptimizationJobCreateOrConnectWithoutImageInput[]
    upsert?: OptimizationJobUpsertWithWhereUniqueWithoutImageInput | OptimizationJobUpsertWithWhereUniqueWithoutImageInput[]
    createMany?: OptimizationJobCreateManyImageInputEnvelope
    set?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    disconnect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    delete?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    update?: OptimizationJobUpdateWithWhereUniqueWithoutImageInput | OptimizationJobUpdateWithWhereUniqueWithoutImageInput[]
    updateMany?: OptimizationJobUpdateManyWithWhereWithoutImageInput | OptimizationJobUpdateManyWithWhereWithoutImageInput[]
    deleteMany?: OptimizationJobScalarWhereInput | OptimizationJobScalarWhereInput[]
  }

  export type OptimizationJobUncheckedUpdateManyWithoutImageNestedInput = {
    create?: XOR<OptimizationJobCreateWithoutImageInput, OptimizationJobUncheckedCreateWithoutImageInput> | OptimizationJobCreateWithoutImageInput[] | OptimizationJobUncheckedCreateWithoutImageInput[]
    connectOrCreate?: OptimizationJobCreateOrConnectWithoutImageInput | OptimizationJobCreateOrConnectWithoutImageInput[]
    upsert?: OptimizationJobUpsertWithWhereUniqueWithoutImageInput | OptimizationJobUpsertWithWhereUniqueWithoutImageInput[]
    createMany?: OptimizationJobCreateManyImageInputEnvelope
    set?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    disconnect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    delete?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    connect?: OptimizationJobWhereUniqueInput | OptimizationJobWhereUniqueInput[]
    update?: OptimizationJobUpdateWithWhereUniqueWithoutImageInput | OptimizationJobUpdateWithWhereUniqueWithoutImageInput[]
    updateMany?: OptimizationJobUpdateManyWithWhereWithoutImageInput | OptimizationJobUpdateManyWithWhereWithoutImageInput[]
    deleteMany?: OptimizationJobScalarWhereInput | OptimizationJobScalarWhereInput[]
  }

  export type ImageCreateNestedOneWithoutOptimizationJobsInput = {
    create?: XOR<ImageCreateWithoutOptimizationJobsInput, ImageUncheckedCreateWithoutOptimizationJobsInput>
    connectOrCreate?: ImageCreateOrConnectWithoutOptimizationJobsInput
    connect?: ImageWhereUniqueInput
  }

  export type ProductCreateNestedOneWithoutOptimizationJobsInput = {
    create?: XOR<ProductCreateWithoutOptimizationJobsInput, ProductUncheckedCreateWithoutOptimizationJobsInput>
    connectOrCreate?: ProductCreateOrConnectWithoutOptimizationJobsInput
    connect?: ProductWhereUniqueInput
  }

  export type ShopCreateNestedOneWithoutOptimizationJobsInput = {
    create?: XOR<ShopCreateWithoutOptimizationJobsInput, ShopUncheckedCreateWithoutOptimizationJobsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutOptimizationJobsInput
    connect?: ShopWhereUniqueInput
  }

  export type EnumJobStatusFieldUpdateOperationsInput = {
    set?: $Enums.JobStatus
  }

  export type ImageUpdateOneRequiredWithoutOptimizationJobsNestedInput = {
    create?: XOR<ImageCreateWithoutOptimizationJobsInput, ImageUncheckedCreateWithoutOptimizationJobsInput>
    connectOrCreate?: ImageCreateOrConnectWithoutOptimizationJobsInput
    upsert?: ImageUpsertWithoutOptimizationJobsInput
    connect?: ImageWhereUniqueInput
    update?: XOR<XOR<ImageUpdateToOneWithWhereWithoutOptimizationJobsInput, ImageUpdateWithoutOptimizationJobsInput>, ImageUncheckedUpdateWithoutOptimizationJobsInput>
  }

  export type ProductUpdateOneRequiredWithoutOptimizationJobsNestedInput = {
    create?: XOR<ProductCreateWithoutOptimizationJobsInput, ProductUncheckedCreateWithoutOptimizationJobsInput>
    connectOrCreate?: ProductCreateOrConnectWithoutOptimizationJobsInput
    upsert?: ProductUpsertWithoutOptimizationJobsInput
    connect?: ProductWhereUniqueInput
    update?: XOR<XOR<ProductUpdateToOneWithWhereWithoutOptimizationJobsInput, ProductUpdateWithoutOptimizationJobsInput>, ProductUncheckedUpdateWithoutOptimizationJobsInput>
  }

  export type ShopUpdateOneRequiredWithoutOptimizationJobsNestedInput = {
    create?: XOR<ShopCreateWithoutOptimizationJobsInput, ShopUncheckedCreateWithoutOptimizationJobsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutOptimizationJobsInput
    upsert?: ShopUpsertWithoutOptimizationJobsInput
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutOptimizationJobsInput, ShopUpdateWithoutOptimizationJobsInput>, ShopUncheckedUpdateWithoutOptimizationJobsInput>
  }

  export type ShopCreateNestedOneWithoutSettingsInput = {
    create?: XOR<ShopCreateWithoutSettingsInput, ShopUncheckedCreateWithoutSettingsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutSettingsInput
    connect?: ShopWhereUniqueInput
  }

  export type ShopUpdateOneRequiredWithoutSettingsNestedInput = {
    create?: XOR<ShopCreateWithoutSettingsInput, ShopUncheckedCreateWithoutSettingsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutSettingsInput
    upsert?: ShopUpsertWithoutSettingsInput
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutSettingsInput, ShopUpdateWithoutSettingsInput>, ShopUncheckedUpdateWithoutSettingsInput>
  }

  export type FloatFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type EnumOptimizationRecordStatusFieldUpdateOperationsInput = {
    set?: $Enums.OptimizationRecordStatus
  }

  export type ShopCreateNestedOneWithoutSubscriptionInput = {
    create?: XOR<ShopCreateWithoutSubscriptionInput, ShopUncheckedCreateWithoutSubscriptionInput>
    connectOrCreate?: ShopCreateOrConnectWithoutSubscriptionInput
    connect?: ShopWhereUniqueInput
  }

  export type EnumPlanTierFieldUpdateOperationsInput = {
    set?: $Enums.PlanTier
  }

  export type EnumSubscriptionStatusFieldUpdateOperationsInput = {
    set?: $Enums.SubscriptionStatus
  }

  export type NullableEnumPlanTierFieldUpdateOperationsInput = {
    set?: $Enums.PlanTier | null
  }

  export type ShopUpdateOneRequiredWithoutSubscriptionNestedInput = {
    create?: XOR<ShopCreateWithoutSubscriptionInput, ShopUncheckedCreateWithoutSubscriptionInput>
    connectOrCreate?: ShopCreateOrConnectWithoutSubscriptionInput
    upsert?: ShopUpsertWithoutSubscriptionInput
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutSubscriptionInput, ShopUpdateWithoutSubscriptionInput>, ShopUncheckedUpdateWithoutSubscriptionInput>
  }

  export type ShopCreateNestedOneWithoutBillingEventsInput = {
    create?: XOR<ShopCreateWithoutBillingEventsInput, ShopUncheckedCreateWithoutBillingEventsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutBillingEventsInput
    connect?: ShopWhereUniqueInput
  }

  export type ShopUpdateOneRequiredWithoutBillingEventsNestedInput = {
    create?: XOR<ShopCreateWithoutBillingEventsInput, ShopUncheckedCreateWithoutBillingEventsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutBillingEventsInput
    upsert?: ShopUpsertWithoutBillingEventsInput
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutBillingEventsInput, ShopUpdateWithoutBillingEventsInput>, ShopUncheckedUpdateWithoutBillingEventsInput>
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type NestedDateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type NestedBoolNullableFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel> | null
    not?: NestedBoolNullableFilter<$PrismaModel> | boolean | null
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedBigIntNullableFilter<$PrismaModel = never> = {
    equals?: bigint | number | BigIntFieldRefInput<$PrismaModel> | null
    in?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel> | null
    notIn?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel> | null
    lt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    lte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    not?: NestedBigIntNullableFilter<$PrismaModel> | bigint | number | null
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type NestedDateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type NestedBoolNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel> | null
    not?: NestedBoolNullableWithAggregatesFilter<$PrismaModel> | boolean | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedBoolNullableFilter<$PrismaModel>
    _max?: NestedBoolNullableFilter<$PrismaModel>
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type NestedBigIntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: bigint | number | BigIntFieldRefInput<$PrismaModel> | null
    in?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel> | null
    notIn?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel> | null
    lt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    lte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    not?: NestedBigIntNullableWithAggregatesFilter<$PrismaModel> | bigint | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedBigIntNullableFilter<$PrismaModel>
    _min?: NestedBigIntNullableFilter<$PrismaModel>
    _max?: NestedBigIntNullableFilter<$PrismaModel>
  }

  export type NestedFloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type NestedEnumImageStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageStatus | EnumImageStatusFieldRefInput<$PrismaModel>
    in?: $Enums.ImageStatus[] | ListEnumImageStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.ImageStatus[] | ListEnumImageStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumImageStatusFilter<$PrismaModel> | $Enums.ImageStatus
  }

  export type NestedIntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type NestedFloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
  }

  export type NestedEnumImageStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.ImageStatus | EnumImageStatusFieldRefInput<$PrismaModel>
    in?: $Enums.ImageStatus[] | ListEnumImageStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.ImageStatus[] | ListEnumImageStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumImageStatusWithAggregatesFilter<$PrismaModel> | $Enums.ImageStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumImageStatusFilter<$PrismaModel>
    _max?: NestedEnumImageStatusFilter<$PrismaModel>
  }

  export type NestedEnumJobStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.JobStatus | EnumJobStatusFieldRefInput<$PrismaModel>
    in?: $Enums.JobStatus[] | ListEnumJobStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.JobStatus[] | ListEnumJobStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumJobStatusFilter<$PrismaModel> | $Enums.JobStatus
  }

  export type NestedEnumJobStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.JobStatus | EnumJobStatusFieldRefInput<$PrismaModel>
    in?: $Enums.JobStatus[] | ListEnumJobStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.JobStatus[] | ListEnumJobStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumJobStatusWithAggregatesFilter<$PrismaModel> | $Enums.JobStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumJobStatusFilter<$PrismaModel>
    _max?: NestedEnumJobStatusFilter<$PrismaModel>
  }

  export type NestedEnumOptimizationRecordStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.OptimizationRecordStatus | EnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    in?: $Enums.OptimizationRecordStatus[] | ListEnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.OptimizationRecordStatus[] | ListEnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumOptimizationRecordStatusFilter<$PrismaModel> | $Enums.OptimizationRecordStatus
  }

  export type NestedFloatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedFloatFilter<$PrismaModel>
    _min?: NestedFloatFilter<$PrismaModel>
    _max?: NestedFloatFilter<$PrismaModel>
  }

  export type NestedEnumOptimizationRecordStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.OptimizationRecordStatus | EnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    in?: $Enums.OptimizationRecordStatus[] | ListEnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.OptimizationRecordStatus[] | ListEnumOptimizationRecordStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumOptimizationRecordStatusWithAggregatesFilter<$PrismaModel> | $Enums.OptimizationRecordStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumOptimizationRecordStatusFilter<$PrismaModel>
    _max?: NestedEnumOptimizationRecordStatusFilter<$PrismaModel>
  }

  export type NestedEnumPlanTierFilter<$PrismaModel = never> = {
    equals?: $Enums.PlanTier | EnumPlanTierFieldRefInput<$PrismaModel>
    in?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel>
    notIn?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel>
    not?: NestedEnumPlanTierFilter<$PrismaModel> | $Enums.PlanTier
  }

  export type NestedEnumSubscriptionStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.SubscriptionStatus | EnumSubscriptionStatusFieldRefInput<$PrismaModel>
    in?: $Enums.SubscriptionStatus[] | ListEnumSubscriptionStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.SubscriptionStatus[] | ListEnumSubscriptionStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumSubscriptionStatusFilter<$PrismaModel> | $Enums.SubscriptionStatus
  }

  export type NestedEnumPlanTierNullableFilter<$PrismaModel = never> = {
    equals?: $Enums.PlanTier | EnumPlanTierFieldRefInput<$PrismaModel> | null
    in?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel> | null
    notIn?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel> | null
    not?: NestedEnumPlanTierNullableFilter<$PrismaModel> | $Enums.PlanTier | null
  }

  export type NestedEnumPlanTierWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.PlanTier | EnumPlanTierFieldRefInput<$PrismaModel>
    in?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel>
    notIn?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel>
    not?: NestedEnumPlanTierWithAggregatesFilter<$PrismaModel> | $Enums.PlanTier
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumPlanTierFilter<$PrismaModel>
    _max?: NestedEnumPlanTierFilter<$PrismaModel>
  }

  export type NestedEnumSubscriptionStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.SubscriptionStatus | EnumSubscriptionStatusFieldRefInput<$PrismaModel>
    in?: $Enums.SubscriptionStatus[] | ListEnumSubscriptionStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.SubscriptionStatus[] | ListEnumSubscriptionStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumSubscriptionStatusWithAggregatesFilter<$PrismaModel> | $Enums.SubscriptionStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumSubscriptionStatusFilter<$PrismaModel>
    _max?: NestedEnumSubscriptionStatusFilter<$PrismaModel>
  }

  export type NestedEnumPlanTierNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.PlanTier | EnumPlanTierFieldRefInput<$PrismaModel> | null
    in?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel> | null
    notIn?: $Enums.PlanTier[] | ListEnumPlanTierFieldRefInput<$PrismaModel> | null
    not?: NestedEnumPlanTierNullableWithAggregatesFilter<$PrismaModel> | $Enums.PlanTier | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedEnumPlanTierNullableFilter<$PrismaModel>
    _max?: NestedEnumPlanTierNullableFilter<$PrismaModel>
  }
  export type NestedJsonNullableFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<NestedJsonNullableFilterBase<$PrismaModel>>, Exclude<keyof Required<NestedJsonNullableFilterBase<$PrismaModel>>, 'path'>>,
        Required<NestedJsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonNullableFilterBase<$PrismaModel>>, 'path'>>

  export type NestedJsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type ImageCreateWithoutShopInput = {
    id?: string
    shopifyImageId: string
    shopifyMediaId?: string | null
    originalUrl: string
    originalFileName?: string | null
    originalFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    originalSizeBytes?: number | null
    optimizedUrl?: string | null
    optimizedFileName?: string | null
    optimizedFormat?: string | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    optimizedSizeBytes?: number | null
    compressionPercent?: number | null
    savedBytes?: number | null
    status?: $Enums.ImageStatus
    optimizedAt?: Date | string | null
    lastError?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    product: ProductCreateNestedOneWithoutImagesInput
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutImageInput
  }

  export type ImageUncheckedCreateWithoutShopInput = {
    id?: string
    productId: string
    shopifyImageId: string
    shopifyMediaId?: string | null
    originalUrl: string
    originalFileName?: string | null
    originalFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    originalSizeBytes?: number | null
    optimizedUrl?: string | null
    optimizedFileName?: string | null
    optimizedFormat?: string | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    optimizedSizeBytes?: number | null
    compressionPercent?: number | null
    savedBytes?: number | null
    status?: $Enums.ImageStatus
    optimizedAt?: Date | string | null
    lastError?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutImageInput
  }

  export type ImageCreateOrConnectWithoutShopInput = {
    where: ImageWhereUniqueInput
    create: XOR<ImageCreateWithoutShopInput, ImageUncheckedCreateWithoutShopInput>
  }

  export type ImageCreateManyShopInputEnvelope = {
    data: ImageCreateManyShopInput | ImageCreateManyShopInput[]
    skipDuplicates?: boolean
  }

  export type OptimizationJobCreateWithoutShopInput = {
    id?: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    image: ImageCreateNestedOneWithoutOptimizationJobsInput
    product: ProductCreateNestedOneWithoutOptimizationJobsInput
  }

  export type OptimizationJobUncheckedCreateWithoutShopInput = {
    id?: string
    productId: string
    imageId: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type OptimizationJobCreateOrConnectWithoutShopInput = {
    where: OptimizationJobWhereUniqueInput
    create: XOR<OptimizationJobCreateWithoutShopInput, OptimizationJobUncheckedCreateWithoutShopInput>
  }

  export type OptimizationJobCreateManyShopInputEnvelope = {
    data: OptimizationJobCreateManyShopInput | OptimizationJobCreateManyShopInput[]
    skipDuplicates?: boolean
  }

  export type ProductCreateWithoutShopInput = {
    id?: string
    shopifyProductId: string
    title: string
    handle?: string | null
    status?: string | null
    vendor?: string | null
    productType?: string | null
    lastSyncedAt?: Date | string | null
    imageCount?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageCreateNestedManyWithoutProductInput
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutProductInput
  }

  export type ProductUncheckedCreateWithoutShopInput = {
    id?: string
    shopifyProductId: string
    title: string
    handle?: string | null
    status?: string | null
    vendor?: string | null
    productType?: string | null
    lastSyncedAt?: Date | string | null
    imageCount?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageUncheckedCreateNestedManyWithoutProductInput
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutProductInput
  }

  export type ProductCreateOrConnectWithoutShopInput = {
    where: ProductWhereUniqueInput
    create: XOR<ProductCreateWithoutShopInput, ProductUncheckedCreateWithoutShopInput>
  }

  export type ProductCreateManyShopInputEnvelope = {
    data: ProductCreateManyShopInput | ProductCreateManyShopInput[]
    skipDuplicates?: boolean
  }

  export type ShopSettingsCreateWithoutShopInput = {
    id?: string
    autoOptimize?: boolean
    enableWebP?: boolean
    enableAvif?: boolean
    compressionQuality?: number
    enableResize?: boolean
    maxWidth?: number | null
    maxHeight?: number | null
    enableAiAltText?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopSettingsUncheckedCreateWithoutShopInput = {
    id?: string
    autoOptimize?: boolean
    enableWebP?: boolean
    enableAvif?: boolean
    compressionQuality?: number
    enableResize?: boolean
    maxWidth?: number | null
    maxHeight?: number | null
    enableAiAltText?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopSettingsCreateOrConnectWithoutShopInput = {
    where: ShopSettingsWhereUniqueInput
    create: XOR<ShopSettingsCreateWithoutShopInput, ShopSettingsUncheckedCreateWithoutShopInput>
  }

  export type SubscriptionCreateWithoutShopInput = {
    id?: string
    shopifySubscriptionId?: string | null
    plan?: $Enums.PlanTier
    status?: $Enums.SubscriptionStatus
    billingInterval?: string
    price?: number
    currency?: string
    currentPeriodEnd?: Date | string | null
    activatedAt?: Date | string | null
    cancelledAt?: Date | string | null
    pendingPlan?: $Enums.PlanTier | null
    pendingShopifySubscriptionId?: string | null
    shopifyEventUpdatedAt?: Date | string | null
    lastSyncedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type SubscriptionUncheckedCreateWithoutShopInput = {
    id?: string
    shopifySubscriptionId?: string | null
    plan?: $Enums.PlanTier
    status?: $Enums.SubscriptionStatus
    billingInterval?: string
    price?: number
    currency?: string
    currentPeriodEnd?: Date | string | null
    activatedAt?: Date | string | null
    cancelledAt?: Date | string | null
    pendingPlan?: $Enums.PlanTier | null
    pendingShopifySubscriptionId?: string | null
    shopifyEventUpdatedAt?: Date | string | null
    lastSyncedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type SubscriptionCreateOrConnectWithoutShopInput = {
    where: SubscriptionWhereUniqueInput
    create: XOR<SubscriptionCreateWithoutShopInput, SubscriptionUncheckedCreateWithoutShopInput>
  }

  export type BillingEventCreateWithoutShopInput = {
    id?: string
    webhookDeliveryId?: string | null
    topic: string
    shopifySubscriptionId?: string | null
    plan?: $Enums.PlanTier | null
    status: string
    eventOccurredAt?: Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type BillingEventUncheckedCreateWithoutShopInput = {
    id?: string
    webhookDeliveryId?: string | null
    topic: string
    shopifySubscriptionId?: string | null
    plan?: $Enums.PlanTier | null
    status: string
    eventOccurredAt?: Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type BillingEventCreateOrConnectWithoutShopInput = {
    where: BillingEventWhereUniqueInput
    create: XOR<BillingEventCreateWithoutShopInput, BillingEventUncheckedCreateWithoutShopInput>
  }

  export type BillingEventCreateManyShopInputEnvelope = {
    data: BillingEventCreateManyShopInput | BillingEventCreateManyShopInput[]
    skipDuplicates?: boolean
  }

  export type ImageUpsertWithWhereUniqueWithoutShopInput = {
    where: ImageWhereUniqueInput
    update: XOR<ImageUpdateWithoutShopInput, ImageUncheckedUpdateWithoutShopInput>
    create: XOR<ImageCreateWithoutShopInput, ImageUncheckedCreateWithoutShopInput>
  }

  export type ImageUpdateWithWhereUniqueWithoutShopInput = {
    where: ImageWhereUniqueInput
    data: XOR<ImageUpdateWithoutShopInput, ImageUncheckedUpdateWithoutShopInput>
  }

  export type ImageUpdateManyWithWhereWithoutShopInput = {
    where: ImageScalarWhereInput
    data: XOR<ImageUpdateManyMutationInput, ImageUncheckedUpdateManyWithoutShopInput>
  }

  export type ImageScalarWhereInput = {
    AND?: ImageScalarWhereInput | ImageScalarWhereInput[]
    OR?: ImageScalarWhereInput[]
    NOT?: ImageScalarWhereInput | ImageScalarWhereInput[]
    id?: StringFilter<"Image"> | string
    shopId?: StringFilter<"Image"> | string
    productId?: StringFilter<"Image"> | string
    shopifyImageId?: StringFilter<"Image"> | string
    shopifyMediaId?: StringNullableFilter<"Image"> | string | null
    originalUrl?: StringFilter<"Image"> | string
    originalFileName?: StringNullableFilter<"Image"> | string | null
    originalFormat?: StringNullableFilter<"Image"> | string | null
    originalWidth?: IntNullableFilter<"Image"> | number | null
    originalHeight?: IntNullableFilter<"Image"> | number | null
    originalSizeBytes?: IntNullableFilter<"Image"> | number | null
    optimizedUrl?: StringNullableFilter<"Image"> | string | null
    optimizedFileName?: StringNullableFilter<"Image"> | string | null
    optimizedFormat?: StringNullableFilter<"Image"> | string | null
    optimizedWidth?: IntNullableFilter<"Image"> | number | null
    optimizedHeight?: IntNullableFilter<"Image"> | number | null
    optimizedSizeBytes?: IntNullableFilter<"Image"> | number | null
    compressionPercent?: FloatNullableFilter<"Image"> | number | null
    savedBytes?: IntNullableFilter<"Image"> | number | null
    status?: EnumImageStatusFilter<"Image"> | $Enums.ImageStatus
    optimizedAt?: DateTimeNullableFilter<"Image"> | Date | string | null
    lastError?: StringNullableFilter<"Image"> | string | null
    createdAt?: DateTimeFilter<"Image"> | Date | string
    updatedAt?: DateTimeFilter<"Image"> | Date | string
  }

  export type OptimizationJobUpsertWithWhereUniqueWithoutShopInput = {
    where: OptimizationJobWhereUniqueInput
    update: XOR<OptimizationJobUpdateWithoutShopInput, OptimizationJobUncheckedUpdateWithoutShopInput>
    create: XOR<OptimizationJobCreateWithoutShopInput, OptimizationJobUncheckedCreateWithoutShopInput>
  }

  export type OptimizationJobUpdateWithWhereUniqueWithoutShopInput = {
    where: OptimizationJobWhereUniqueInput
    data: XOR<OptimizationJobUpdateWithoutShopInput, OptimizationJobUncheckedUpdateWithoutShopInput>
  }

  export type OptimizationJobUpdateManyWithWhereWithoutShopInput = {
    where: OptimizationJobScalarWhereInput
    data: XOR<OptimizationJobUpdateManyMutationInput, OptimizationJobUncheckedUpdateManyWithoutShopInput>
  }

  export type OptimizationJobScalarWhereInput = {
    AND?: OptimizationJobScalarWhereInput | OptimizationJobScalarWhereInput[]
    OR?: OptimizationJobScalarWhereInput[]
    NOT?: OptimizationJobScalarWhereInput | OptimizationJobScalarWhereInput[]
    id?: StringFilter<"OptimizationJob"> | string
    shopId?: StringFilter<"OptimizationJob"> | string
    productId?: StringFilter<"OptimizationJob"> | string
    imageId?: StringFilter<"OptimizationJob"> | string
    status?: EnumJobStatusFilter<"OptimizationJob"> | $Enums.JobStatus
    targetFormat?: StringNullableFilter<"OptimizationJob"> | string | null
    quality?: IntNullableFilter<"OptimizationJob"> | number | null
    startedAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    completedAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    originalSizeBytes?: IntNullableFilter<"OptimizationJob"> | number | null
    optimizedSizeBytes?: IntNullableFilter<"OptimizationJob"> | number | null
    savedBytes?: IntNullableFilter<"OptimizationJob"> | number | null
    compressionPercent?: FloatNullableFilter<"OptimizationJob"> | number | null
    errorMessage?: StringNullableFilter<"OptimizationJob"> | string | null
    retryCount?: IntFilter<"OptimizationJob"> | number
    workerId?: StringNullableFilter<"OptimizationJob"> | string | null
    leaseToken?: StringNullableFilter<"OptimizationJob"> | string | null
    leaseExpiresAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    heartbeatAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    nextRunAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    maxRetries?: IntFilter<"OptimizationJob"> | number
    lastErrorAt?: DateTimeNullableFilter<"OptimizationJob"> | Date | string | null
    createdAt?: DateTimeFilter<"OptimizationJob"> | Date | string
    updatedAt?: DateTimeFilter<"OptimizationJob"> | Date | string
  }

  export type ProductUpsertWithWhereUniqueWithoutShopInput = {
    where: ProductWhereUniqueInput
    update: XOR<ProductUpdateWithoutShopInput, ProductUncheckedUpdateWithoutShopInput>
    create: XOR<ProductCreateWithoutShopInput, ProductUncheckedCreateWithoutShopInput>
  }

  export type ProductUpdateWithWhereUniqueWithoutShopInput = {
    where: ProductWhereUniqueInput
    data: XOR<ProductUpdateWithoutShopInput, ProductUncheckedUpdateWithoutShopInput>
  }

  export type ProductUpdateManyWithWhereWithoutShopInput = {
    where: ProductScalarWhereInput
    data: XOR<ProductUpdateManyMutationInput, ProductUncheckedUpdateManyWithoutShopInput>
  }

  export type ProductScalarWhereInput = {
    AND?: ProductScalarWhereInput | ProductScalarWhereInput[]
    OR?: ProductScalarWhereInput[]
    NOT?: ProductScalarWhereInput | ProductScalarWhereInput[]
    id?: StringFilter<"Product"> | string
    shopId?: StringFilter<"Product"> | string
    shopifyProductId?: StringFilter<"Product"> | string
    title?: StringFilter<"Product"> | string
    handle?: StringNullableFilter<"Product"> | string | null
    status?: StringNullableFilter<"Product"> | string | null
    vendor?: StringNullableFilter<"Product"> | string | null
    productType?: StringNullableFilter<"Product"> | string | null
    lastSyncedAt?: DateTimeNullableFilter<"Product"> | Date | string | null
    imageCount?: IntFilter<"Product"> | number
    createdAt?: DateTimeFilter<"Product"> | Date | string
    updatedAt?: DateTimeFilter<"Product"> | Date | string
  }

  export type ShopSettingsUpsertWithoutShopInput = {
    update: XOR<ShopSettingsUpdateWithoutShopInput, ShopSettingsUncheckedUpdateWithoutShopInput>
    create: XOR<ShopSettingsCreateWithoutShopInput, ShopSettingsUncheckedCreateWithoutShopInput>
    where?: ShopSettingsWhereInput
  }

  export type ShopSettingsUpdateToOneWithWhereWithoutShopInput = {
    where?: ShopSettingsWhereInput
    data: XOR<ShopSettingsUpdateWithoutShopInput, ShopSettingsUncheckedUpdateWithoutShopInput>
  }

  export type ShopSettingsUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    autoOptimize?: BoolFieldUpdateOperationsInput | boolean
    enableWebP?: BoolFieldUpdateOperationsInput | boolean
    enableAvif?: BoolFieldUpdateOperationsInput | boolean
    compressionQuality?: IntFieldUpdateOperationsInput | number
    enableResize?: BoolFieldUpdateOperationsInput | boolean
    maxWidth?: NullableIntFieldUpdateOperationsInput | number | null
    maxHeight?: NullableIntFieldUpdateOperationsInput | number | null
    enableAiAltText?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopSettingsUncheckedUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    autoOptimize?: BoolFieldUpdateOperationsInput | boolean
    enableWebP?: BoolFieldUpdateOperationsInput | boolean
    enableAvif?: BoolFieldUpdateOperationsInput | boolean
    compressionQuality?: IntFieldUpdateOperationsInput | number
    enableResize?: BoolFieldUpdateOperationsInput | boolean
    maxWidth?: NullableIntFieldUpdateOperationsInput | number | null
    maxHeight?: NullableIntFieldUpdateOperationsInput | number | null
    enableAiAltText?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SubscriptionUpsertWithoutShopInput = {
    update: XOR<SubscriptionUpdateWithoutShopInput, SubscriptionUncheckedUpdateWithoutShopInput>
    create: XOR<SubscriptionCreateWithoutShopInput, SubscriptionUncheckedCreateWithoutShopInput>
    where?: SubscriptionWhereInput
  }

  export type SubscriptionUpdateToOneWithWhereWithoutShopInput = {
    where?: SubscriptionWhereInput
    data: XOR<SubscriptionUpdateWithoutShopInput, SubscriptionUncheckedUpdateWithoutShopInput>
  }

  export type SubscriptionUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: EnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier
    status?: EnumSubscriptionStatusFieldUpdateOperationsInput | $Enums.SubscriptionStatus
    billingInterval?: StringFieldUpdateOperationsInput | string
    price?: FloatFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    currentPeriodEnd?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    activatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    cancelledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    pendingPlan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    pendingShopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    shopifyEventUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SubscriptionUncheckedUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: EnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier
    status?: EnumSubscriptionStatusFieldUpdateOperationsInput | $Enums.SubscriptionStatus
    billingInterval?: StringFieldUpdateOperationsInput | string
    price?: FloatFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    currentPeriodEnd?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    activatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    cancelledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    pendingPlan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    pendingShopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    shopifyEventUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BillingEventUpsertWithWhereUniqueWithoutShopInput = {
    where: BillingEventWhereUniqueInput
    update: XOR<BillingEventUpdateWithoutShopInput, BillingEventUncheckedUpdateWithoutShopInput>
    create: XOR<BillingEventCreateWithoutShopInput, BillingEventUncheckedCreateWithoutShopInput>
  }

  export type BillingEventUpdateWithWhereUniqueWithoutShopInput = {
    where: BillingEventWhereUniqueInput
    data: XOR<BillingEventUpdateWithoutShopInput, BillingEventUncheckedUpdateWithoutShopInput>
  }

  export type BillingEventUpdateManyWithWhereWithoutShopInput = {
    where: BillingEventScalarWhereInput
    data: XOR<BillingEventUpdateManyMutationInput, BillingEventUncheckedUpdateManyWithoutShopInput>
  }

  export type BillingEventScalarWhereInput = {
    AND?: BillingEventScalarWhereInput | BillingEventScalarWhereInput[]
    OR?: BillingEventScalarWhereInput[]
    NOT?: BillingEventScalarWhereInput | BillingEventScalarWhereInput[]
    id?: StringFilter<"BillingEvent"> | string
    shopId?: StringFilter<"BillingEvent"> | string
    webhookDeliveryId?: StringNullableFilter<"BillingEvent"> | string | null
    topic?: StringFilter<"BillingEvent"> | string
    shopifySubscriptionId?: StringNullableFilter<"BillingEvent"> | string | null
    plan?: EnumPlanTierNullableFilter<"BillingEvent"> | $Enums.PlanTier | null
    status?: StringFilter<"BillingEvent"> | string
    eventOccurredAt?: DateTimeNullableFilter<"BillingEvent"> | Date | string | null
    payloadSummary?: JsonNullableFilter<"BillingEvent">
    createdAt?: DateTimeFilter<"BillingEvent"> | Date | string
  }

  export type ImageCreateWithoutProductInput = {
    id?: string
    shopifyImageId: string
    shopifyMediaId?: string | null
    originalUrl: string
    originalFileName?: string | null
    originalFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    originalSizeBytes?: number | null
    optimizedUrl?: string | null
    optimizedFileName?: string | null
    optimizedFormat?: string | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    optimizedSizeBytes?: number | null
    compressionPercent?: number | null
    savedBytes?: number | null
    status?: $Enums.ImageStatus
    optimizedAt?: Date | string | null
    lastError?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    shop: ShopCreateNestedOneWithoutImagesInput
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutImageInput
  }

  export type ImageUncheckedCreateWithoutProductInput = {
    id?: string
    shopId: string
    shopifyImageId: string
    shopifyMediaId?: string | null
    originalUrl: string
    originalFileName?: string | null
    originalFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    originalSizeBytes?: number | null
    optimizedUrl?: string | null
    optimizedFileName?: string | null
    optimizedFormat?: string | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    optimizedSizeBytes?: number | null
    compressionPercent?: number | null
    savedBytes?: number | null
    status?: $Enums.ImageStatus
    optimizedAt?: Date | string | null
    lastError?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutImageInput
  }

  export type ImageCreateOrConnectWithoutProductInput = {
    where: ImageWhereUniqueInput
    create: XOR<ImageCreateWithoutProductInput, ImageUncheckedCreateWithoutProductInput>
  }

  export type ImageCreateManyProductInputEnvelope = {
    data: ImageCreateManyProductInput | ImageCreateManyProductInput[]
    skipDuplicates?: boolean
  }

  export type OptimizationJobCreateWithoutProductInput = {
    id?: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    image: ImageCreateNestedOneWithoutOptimizationJobsInput
    shop: ShopCreateNestedOneWithoutOptimizationJobsInput
  }

  export type OptimizationJobUncheckedCreateWithoutProductInput = {
    id?: string
    shopId: string
    imageId: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type OptimizationJobCreateOrConnectWithoutProductInput = {
    where: OptimizationJobWhereUniqueInput
    create: XOR<OptimizationJobCreateWithoutProductInput, OptimizationJobUncheckedCreateWithoutProductInput>
  }

  export type OptimizationJobCreateManyProductInputEnvelope = {
    data: OptimizationJobCreateManyProductInput | OptimizationJobCreateManyProductInput[]
    skipDuplicates?: boolean
  }

  export type ShopCreateWithoutProductsInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageCreateNestedManyWithoutShopInput
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutShopInput
    settings?: ShopSettingsCreateNestedOneWithoutShopInput
    subscription?: SubscriptionCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateWithoutProductsInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageUncheckedCreateNestedManyWithoutShopInput
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutShopInput
    settings?: ShopSettingsUncheckedCreateNestedOneWithoutShopInput
    subscription?: SubscriptionUncheckedCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopCreateOrConnectWithoutProductsInput = {
    where: ShopWhereUniqueInput
    create: XOR<ShopCreateWithoutProductsInput, ShopUncheckedCreateWithoutProductsInput>
  }

  export type ImageUpsertWithWhereUniqueWithoutProductInput = {
    where: ImageWhereUniqueInput
    update: XOR<ImageUpdateWithoutProductInput, ImageUncheckedUpdateWithoutProductInput>
    create: XOR<ImageCreateWithoutProductInput, ImageUncheckedCreateWithoutProductInput>
  }

  export type ImageUpdateWithWhereUniqueWithoutProductInput = {
    where: ImageWhereUniqueInput
    data: XOR<ImageUpdateWithoutProductInput, ImageUncheckedUpdateWithoutProductInput>
  }

  export type ImageUpdateManyWithWhereWithoutProductInput = {
    where: ImageScalarWhereInput
    data: XOR<ImageUpdateManyMutationInput, ImageUncheckedUpdateManyWithoutProductInput>
  }

  export type OptimizationJobUpsertWithWhereUniqueWithoutProductInput = {
    where: OptimizationJobWhereUniqueInput
    update: XOR<OptimizationJobUpdateWithoutProductInput, OptimizationJobUncheckedUpdateWithoutProductInput>
    create: XOR<OptimizationJobCreateWithoutProductInput, OptimizationJobUncheckedCreateWithoutProductInput>
  }

  export type OptimizationJobUpdateWithWhereUniqueWithoutProductInput = {
    where: OptimizationJobWhereUniqueInput
    data: XOR<OptimizationJobUpdateWithoutProductInput, OptimizationJobUncheckedUpdateWithoutProductInput>
  }

  export type OptimizationJobUpdateManyWithWhereWithoutProductInput = {
    where: OptimizationJobScalarWhereInput
    data: XOR<OptimizationJobUpdateManyMutationInput, OptimizationJobUncheckedUpdateManyWithoutProductInput>
  }

  export type ShopUpsertWithoutProductsInput = {
    update: XOR<ShopUpdateWithoutProductsInput, ShopUncheckedUpdateWithoutProductsInput>
    create: XOR<ShopCreateWithoutProductsInput, ShopUncheckedCreateWithoutProductsInput>
    where?: ShopWhereInput
  }

  export type ShopUpdateToOneWithWhereWithoutProductsInput = {
    where?: ShopWhereInput
    data: XOR<ShopUpdateWithoutProductsInput, ShopUncheckedUpdateWithoutProductsInput>
  }

  export type ShopUpdateWithoutProductsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUpdateManyWithoutShopNestedInput
    optimizationJobs?: OptimizationJobUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUpdateOneWithoutShopNestedInput
    subscription?: SubscriptionUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateWithoutProductsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUncheckedUpdateManyWithoutShopNestedInput
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUncheckedUpdateOneWithoutShopNestedInput
    subscription?: SubscriptionUncheckedUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUncheckedUpdateManyWithoutShopNestedInput
  }

  export type ProductCreateWithoutImagesInput = {
    id?: string
    shopifyProductId: string
    title: string
    handle?: string | null
    status?: string | null
    vendor?: string | null
    productType?: string | null
    lastSyncedAt?: Date | string | null
    imageCount?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutProductInput
    shop: ShopCreateNestedOneWithoutProductsInput
  }

  export type ProductUncheckedCreateWithoutImagesInput = {
    id?: string
    shopId: string
    shopifyProductId: string
    title: string
    handle?: string | null
    status?: string | null
    vendor?: string | null
    productType?: string | null
    lastSyncedAt?: Date | string | null
    imageCount?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutProductInput
  }

  export type ProductCreateOrConnectWithoutImagesInput = {
    where: ProductWhereUniqueInput
    create: XOR<ProductCreateWithoutImagesInput, ProductUncheckedCreateWithoutImagesInput>
  }

  export type ShopCreateWithoutImagesInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutShopInput
    products?: ProductCreateNestedManyWithoutShopInput
    settings?: ShopSettingsCreateNestedOneWithoutShopInput
    subscription?: SubscriptionCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateWithoutImagesInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutShopInput
    products?: ProductUncheckedCreateNestedManyWithoutShopInput
    settings?: ShopSettingsUncheckedCreateNestedOneWithoutShopInput
    subscription?: SubscriptionUncheckedCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopCreateOrConnectWithoutImagesInput = {
    where: ShopWhereUniqueInput
    create: XOR<ShopCreateWithoutImagesInput, ShopUncheckedCreateWithoutImagesInput>
  }

  export type OptimizationJobCreateWithoutImageInput = {
    id?: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    product: ProductCreateNestedOneWithoutOptimizationJobsInput
    shop: ShopCreateNestedOneWithoutOptimizationJobsInput
  }

  export type OptimizationJobUncheckedCreateWithoutImageInput = {
    id?: string
    shopId: string
    productId: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type OptimizationJobCreateOrConnectWithoutImageInput = {
    where: OptimizationJobWhereUniqueInput
    create: XOR<OptimizationJobCreateWithoutImageInput, OptimizationJobUncheckedCreateWithoutImageInput>
  }

  export type OptimizationJobCreateManyImageInputEnvelope = {
    data: OptimizationJobCreateManyImageInput | OptimizationJobCreateManyImageInput[]
    skipDuplicates?: boolean
  }

  export type ProductUpsertWithoutImagesInput = {
    update: XOR<ProductUpdateWithoutImagesInput, ProductUncheckedUpdateWithoutImagesInput>
    create: XOR<ProductCreateWithoutImagesInput, ProductUncheckedCreateWithoutImagesInput>
    where?: ProductWhereInput
  }

  export type ProductUpdateToOneWithWhereWithoutImagesInput = {
    where?: ProductWhereInput
    data: XOR<ProductUpdateWithoutImagesInput, ProductUncheckedUpdateWithoutImagesInput>
  }

  export type ProductUpdateWithoutImagesInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyProductId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    handle?: NullableStringFieldUpdateOperationsInput | string | null
    status?: NullableStringFieldUpdateOperationsInput | string | null
    vendor?: NullableStringFieldUpdateOperationsInput | string | null
    productType?: NullableStringFieldUpdateOperationsInput | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    imageCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    optimizationJobs?: OptimizationJobUpdateManyWithoutProductNestedInput
    shop?: ShopUpdateOneRequiredWithoutProductsNestedInput
  }

  export type ProductUncheckedUpdateWithoutImagesInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    shopifyProductId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    handle?: NullableStringFieldUpdateOperationsInput | string | null
    status?: NullableStringFieldUpdateOperationsInput | string | null
    vendor?: NullableStringFieldUpdateOperationsInput | string | null
    productType?: NullableStringFieldUpdateOperationsInput | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    imageCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutProductNestedInput
  }

  export type ShopUpsertWithoutImagesInput = {
    update: XOR<ShopUpdateWithoutImagesInput, ShopUncheckedUpdateWithoutImagesInput>
    create: XOR<ShopCreateWithoutImagesInput, ShopUncheckedCreateWithoutImagesInput>
    where?: ShopWhereInput
  }

  export type ShopUpdateToOneWithWhereWithoutImagesInput = {
    where?: ShopWhereInput
    data: XOR<ShopUpdateWithoutImagesInput, ShopUncheckedUpdateWithoutImagesInput>
  }

  export type ShopUpdateWithoutImagesInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    optimizationJobs?: OptimizationJobUpdateManyWithoutShopNestedInput
    products?: ProductUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUpdateOneWithoutShopNestedInput
    subscription?: SubscriptionUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateWithoutImagesInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutShopNestedInput
    products?: ProductUncheckedUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUncheckedUpdateOneWithoutShopNestedInput
    subscription?: SubscriptionUncheckedUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUncheckedUpdateManyWithoutShopNestedInput
  }

  export type OptimizationJobUpsertWithWhereUniqueWithoutImageInput = {
    where: OptimizationJobWhereUniqueInput
    update: XOR<OptimizationJobUpdateWithoutImageInput, OptimizationJobUncheckedUpdateWithoutImageInput>
    create: XOR<OptimizationJobCreateWithoutImageInput, OptimizationJobUncheckedCreateWithoutImageInput>
  }

  export type OptimizationJobUpdateWithWhereUniqueWithoutImageInput = {
    where: OptimizationJobWhereUniqueInput
    data: XOR<OptimizationJobUpdateWithoutImageInput, OptimizationJobUncheckedUpdateWithoutImageInput>
  }

  export type OptimizationJobUpdateManyWithWhereWithoutImageInput = {
    where: OptimizationJobScalarWhereInput
    data: XOR<OptimizationJobUpdateManyMutationInput, OptimizationJobUncheckedUpdateManyWithoutImageInput>
  }

  export type ImageCreateWithoutOptimizationJobsInput = {
    id?: string
    shopifyImageId: string
    shopifyMediaId?: string | null
    originalUrl: string
    originalFileName?: string | null
    originalFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    originalSizeBytes?: number | null
    optimizedUrl?: string | null
    optimizedFileName?: string | null
    optimizedFormat?: string | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    optimizedSizeBytes?: number | null
    compressionPercent?: number | null
    savedBytes?: number | null
    status?: $Enums.ImageStatus
    optimizedAt?: Date | string | null
    lastError?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    product: ProductCreateNestedOneWithoutImagesInput
    shop: ShopCreateNestedOneWithoutImagesInput
  }

  export type ImageUncheckedCreateWithoutOptimizationJobsInput = {
    id?: string
    shopId: string
    productId: string
    shopifyImageId: string
    shopifyMediaId?: string | null
    originalUrl: string
    originalFileName?: string | null
    originalFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    originalSizeBytes?: number | null
    optimizedUrl?: string | null
    optimizedFileName?: string | null
    optimizedFormat?: string | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    optimizedSizeBytes?: number | null
    compressionPercent?: number | null
    savedBytes?: number | null
    status?: $Enums.ImageStatus
    optimizedAt?: Date | string | null
    lastError?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageCreateOrConnectWithoutOptimizationJobsInput = {
    where: ImageWhereUniqueInput
    create: XOR<ImageCreateWithoutOptimizationJobsInput, ImageUncheckedCreateWithoutOptimizationJobsInput>
  }

  export type ProductCreateWithoutOptimizationJobsInput = {
    id?: string
    shopifyProductId: string
    title: string
    handle?: string | null
    status?: string | null
    vendor?: string | null
    productType?: string | null
    lastSyncedAt?: Date | string | null
    imageCount?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageCreateNestedManyWithoutProductInput
    shop: ShopCreateNestedOneWithoutProductsInput
  }

  export type ProductUncheckedCreateWithoutOptimizationJobsInput = {
    id?: string
    shopId: string
    shopifyProductId: string
    title: string
    handle?: string | null
    status?: string | null
    vendor?: string | null
    productType?: string | null
    lastSyncedAt?: Date | string | null
    imageCount?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageUncheckedCreateNestedManyWithoutProductInput
  }

  export type ProductCreateOrConnectWithoutOptimizationJobsInput = {
    where: ProductWhereUniqueInput
    create: XOR<ProductCreateWithoutOptimizationJobsInput, ProductUncheckedCreateWithoutOptimizationJobsInput>
  }

  export type ShopCreateWithoutOptimizationJobsInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageCreateNestedManyWithoutShopInput
    products?: ProductCreateNestedManyWithoutShopInput
    settings?: ShopSettingsCreateNestedOneWithoutShopInput
    subscription?: SubscriptionCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateWithoutOptimizationJobsInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageUncheckedCreateNestedManyWithoutShopInput
    products?: ProductUncheckedCreateNestedManyWithoutShopInput
    settings?: ShopSettingsUncheckedCreateNestedOneWithoutShopInput
    subscription?: SubscriptionUncheckedCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopCreateOrConnectWithoutOptimizationJobsInput = {
    where: ShopWhereUniqueInput
    create: XOR<ShopCreateWithoutOptimizationJobsInput, ShopUncheckedCreateWithoutOptimizationJobsInput>
  }

  export type ImageUpsertWithoutOptimizationJobsInput = {
    update: XOR<ImageUpdateWithoutOptimizationJobsInput, ImageUncheckedUpdateWithoutOptimizationJobsInput>
    create: XOR<ImageCreateWithoutOptimizationJobsInput, ImageUncheckedCreateWithoutOptimizationJobsInput>
    where?: ImageWhereInput
  }

  export type ImageUpdateToOneWithWhereWithoutOptimizationJobsInput = {
    where?: ImageWhereInput
    data: XOR<ImageUpdateWithoutOptimizationJobsInput, ImageUncheckedUpdateWithoutOptimizationJobsInput>
  }

  export type ImageUpdateWithoutOptimizationJobsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    product?: ProductUpdateOneRequiredWithoutImagesNestedInput
    shop?: ShopUpdateOneRequiredWithoutImagesNestedInput
  }

  export type ImageUncheckedUpdateWithoutOptimizationJobsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    productId?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProductUpsertWithoutOptimizationJobsInput = {
    update: XOR<ProductUpdateWithoutOptimizationJobsInput, ProductUncheckedUpdateWithoutOptimizationJobsInput>
    create: XOR<ProductCreateWithoutOptimizationJobsInput, ProductUncheckedCreateWithoutOptimizationJobsInput>
    where?: ProductWhereInput
  }

  export type ProductUpdateToOneWithWhereWithoutOptimizationJobsInput = {
    where?: ProductWhereInput
    data: XOR<ProductUpdateWithoutOptimizationJobsInput, ProductUncheckedUpdateWithoutOptimizationJobsInput>
  }

  export type ProductUpdateWithoutOptimizationJobsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyProductId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    handle?: NullableStringFieldUpdateOperationsInput | string | null
    status?: NullableStringFieldUpdateOperationsInput | string | null
    vendor?: NullableStringFieldUpdateOperationsInput | string | null
    productType?: NullableStringFieldUpdateOperationsInput | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    imageCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUpdateManyWithoutProductNestedInput
    shop?: ShopUpdateOneRequiredWithoutProductsNestedInput
  }

  export type ProductUncheckedUpdateWithoutOptimizationJobsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    shopifyProductId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    handle?: NullableStringFieldUpdateOperationsInput | string | null
    status?: NullableStringFieldUpdateOperationsInput | string | null
    vendor?: NullableStringFieldUpdateOperationsInput | string | null
    productType?: NullableStringFieldUpdateOperationsInput | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    imageCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUncheckedUpdateManyWithoutProductNestedInput
  }

  export type ShopUpsertWithoutOptimizationJobsInput = {
    update: XOR<ShopUpdateWithoutOptimizationJobsInput, ShopUncheckedUpdateWithoutOptimizationJobsInput>
    create: XOR<ShopCreateWithoutOptimizationJobsInput, ShopUncheckedCreateWithoutOptimizationJobsInput>
    where?: ShopWhereInput
  }

  export type ShopUpdateToOneWithWhereWithoutOptimizationJobsInput = {
    where?: ShopWhereInput
    data: XOR<ShopUpdateWithoutOptimizationJobsInput, ShopUncheckedUpdateWithoutOptimizationJobsInput>
  }

  export type ShopUpdateWithoutOptimizationJobsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUpdateManyWithoutShopNestedInput
    products?: ProductUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUpdateOneWithoutShopNestedInput
    subscription?: SubscriptionUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateWithoutOptimizationJobsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUncheckedUpdateManyWithoutShopNestedInput
    products?: ProductUncheckedUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUncheckedUpdateOneWithoutShopNestedInput
    subscription?: SubscriptionUncheckedUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUncheckedUpdateManyWithoutShopNestedInput
  }

  export type ShopCreateWithoutSettingsInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageCreateNestedManyWithoutShopInput
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutShopInput
    products?: ProductCreateNestedManyWithoutShopInput
    subscription?: SubscriptionCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateWithoutSettingsInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageUncheckedCreateNestedManyWithoutShopInput
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutShopInput
    products?: ProductUncheckedCreateNestedManyWithoutShopInput
    subscription?: SubscriptionUncheckedCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopCreateOrConnectWithoutSettingsInput = {
    where: ShopWhereUniqueInput
    create: XOR<ShopCreateWithoutSettingsInput, ShopUncheckedCreateWithoutSettingsInput>
  }

  export type ShopUpsertWithoutSettingsInput = {
    update: XOR<ShopUpdateWithoutSettingsInput, ShopUncheckedUpdateWithoutSettingsInput>
    create: XOR<ShopCreateWithoutSettingsInput, ShopUncheckedCreateWithoutSettingsInput>
    where?: ShopWhereInput
  }

  export type ShopUpdateToOneWithWhereWithoutSettingsInput = {
    where?: ShopWhereInput
    data: XOR<ShopUpdateWithoutSettingsInput, ShopUncheckedUpdateWithoutSettingsInput>
  }

  export type ShopUpdateWithoutSettingsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUpdateManyWithoutShopNestedInput
    optimizationJobs?: OptimizationJobUpdateManyWithoutShopNestedInput
    products?: ProductUpdateManyWithoutShopNestedInput
    subscription?: SubscriptionUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateWithoutSettingsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUncheckedUpdateManyWithoutShopNestedInput
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutShopNestedInput
    products?: ProductUncheckedUpdateManyWithoutShopNestedInput
    subscription?: SubscriptionUncheckedUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUncheckedUpdateManyWithoutShopNestedInput
  }

  export type ShopCreateWithoutSubscriptionInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageCreateNestedManyWithoutShopInput
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutShopInput
    products?: ProductCreateNestedManyWithoutShopInput
    settings?: ShopSettingsCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateWithoutSubscriptionInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageUncheckedCreateNestedManyWithoutShopInput
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutShopInput
    products?: ProductUncheckedCreateNestedManyWithoutShopInput
    settings?: ShopSettingsUncheckedCreateNestedOneWithoutShopInput
    billingEvents?: BillingEventUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopCreateOrConnectWithoutSubscriptionInput = {
    where: ShopWhereUniqueInput
    create: XOR<ShopCreateWithoutSubscriptionInput, ShopUncheckedCreateWithoutSubscriptionInput>
  }

  export type ShopUpsertWithoutSubscriptionInput = {
    update: XOR<ShopUpdateWithoutSubscriptionInput, ShopUncheckedUpdateWithoutSubscriptionInput>
    create: XOR<ShopCreateWithoutSubscriptionInput, ShopUncheckedCreateWithoutSubscriptionInput>
    where?: ShopWhereInput
  }

  export type ShopUpdateToOneWithWhereWithoutSubscriptionInput = {
    where?: ShopWhereInput
    data: XOR<ShopUpdateWithoutSubscriptionInput, ShopUncheckedUpdateWithoutSubscriptionInput>
  }

  export type ShopUpdateWithoutSubscriptionInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUpdateManyWithoutShopNestedInput
    optimizationJobs?: OptimizationJobUpdateManyWithoutShopNestedInput
    products?: ProductUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateWithoutSubscriptionInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUncheckedUpdateManyWithoutShopNestedInput
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutShopNestedInput
    products?: ProductUncheckedUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUncheckedUpdateOneWithoutShopNestedInput
    billingEvents?: BillingEventUncheckedUpdateManyWithoutShopNestedInput
  }

  export type ShopCreateWithoutBillingEventsInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageCreateNestedManyWithoutShopInput
    optimizationJobs?: OptimizationJobCreateNestedManyWithoutShopInput
    products?: ProductCreateNestedManyWithoutShopInput
    settings?: ShopSettingsCreateNestedOneWithoutShopInput
    subscription?: SubscriptionCreateNestedOneWithoutShopInput
  }

  export type ShopUncheckedCreateWithoutBillingEventsInput = {
    id?: string
    shopifyDomain: string
    shopifyShopId?: string | null
    name?: string | null
    email?: string | null
    currencyCode?: string | null
    timezone?: string | null
    installed?: boolean
    installedAt?: Date | string
    uninstalledAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    images?: ImageUncheckedCreateNestedManyWithoutShopInput
    optimizationJobs?: OptimizationJobUncheckedCreateNestedManyWithoutShopInput
    products?: ProductUncheckedCreateNestedManyWithoutShopInput
    settings?: ShopSettingsUncheckedCreateNestedOneWithoutShopInput
    subscription?: SubscriptionUncheckedCreateNestedOneWithoutShopInput
  }

  export type ShopCreateOrConnectWithoutBillingEventsInput = {
    where: ShopWhereUniqueInput
    create: XOR<ShopCreateWithoutBillingEventsInput, ShopUncheckedCreateWithoutBillingEventsInput>
  }

  export type ShopUpsertWithoutBillingEventsInput = {
    update: XOR<ShopUpdateWithoutBillingEventsInput, ShopUncheckedUpdateWithoutBillingEventsInput>
    create: XOR<ShopCreateWithoutBillingEventsInput, ShopUncheckedCreateWithoutBillingEventsInput>
    where?: ShopWhereInput
  }

  export type ShopUpdateToOneWithWhereWithoutBillingEventsInput = {
    where?: ShopWhereInput
    data: XOR<ShopUpdateWithoutBillingEventsInput, ShopUncheckedUpdateWithoutBillingEventsInput>
  }

  export type ShopUpdateWithoutBillingEventsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUpdateManyWithoutShopNestedInput
    optimizationJobs?: OptimizationJobUpdateManyWithoutShopNestedInput
    products?: ProductUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUpdateOneWithoutShopNestedInput
    subscription?: SubscriptionUpdateOneWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateWithoutBillingEventsInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyDomain?: StringFieldUpdateOperationsInput | string
    shopifyShopId?: NullableStringFieldUpdateOperationsInput | string | null
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    currencyCode?: NullableStringFieldUpdateOperationsInput | string | null
    timezone?: NullableStringFieldUpdateOperationsInput | string | null
    installed?: BoolFieldUpdateOperationsInput | boolean
    installedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    uninstalledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUncheckedUpdateManyWithoutShopNestedInput
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutShopNestedInput
    products?: ProductUncheckedUpdateManyWithoutShopNestedInput
    settings?: ShopSettingsUncheckedUpdateOneWithoutShopNestedInput
    subscription?: SubscriptionUncheckedUpdateOneWithoutShopNestedInput
  }

  export type ImageCreateManyShopInput = {
    id?: string
    productId: string
    shopifyImageId: string
    shopifyMediaId?: string | null
    originalUrl: string
    originalFileName?: string | null
    originalFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    originalSizeBytes?: number | null
    optimizedUrl?: string | null
    optimizedFileName?: string | null
    optimizedFormat?: string | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    optimizedSizeBytes?: number | null
    compressionPercent?: number | null
    savedBytes?: number | null
    status?: $Enums.ImageStatus
    optimizedAt?: Date | string | null
    lastError?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type OptimizationJobCreateManyShopInput = {
    id?: string
    productId: string
    imageId: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ProductCreateManyShopInput = {
    id?: string
    shopifyProductId: string
    title: string
    handle?: string | null
    status?: string | null
    vendor?: string | null
    productType?: string | null
    lastSyncedAt?: Date | string | null
    imageCount?: number
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type BillingEventCreateManyShopInput = {
    id?: string
    webhookDeliveryId?: string | null
    topic: string
    shopifySubscriptionId?: string | null
    plan?: $Enums.PlanTier | null
    status: string
    eventOccurredAt?: Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type ImageUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    product?: ProductUpdateOneRequiredWithoutImagesNestedInput
    optimizationJobs?: OptimizationJobUpdateManyWithoutImageNestedInput
  }

  export type ImageUncheckedUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    productId?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutImageNestedInput
  }

  export type ImageUncheckedUpdateManyWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    productId?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationJobUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    image?: ImageUpdateOneRequiredWithoutOptimizationJobsNestedInput
    product?: ProductUpdateOneRequiredWithoutOptimizationJobsNestedInput
  }

  export type OptimizationJobUncheckedUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    productId?: StringFieldUpdateOperationsInput | string
    imageId?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationJobUncheckedUpdateManyWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    productId?: StringFieldUpdateOperationsInput | string
    imageId?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProductUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyProductId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    handle?: NullableStringFieldUpdateOperationsInput | string | null
    status?: NullableStringFieldUpdateOperationsInput | string | null
    vendor?: NullableStringFieldUpdateOperationsInput | string | null
    productType?: NullableStringFieldUpdateOperationsInput | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    imageCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUpdateManyWithoutProductNestedInput
    optimizationJobs?: OptimizationJobUpdateManyWithoutProductNestedInput
  }

  export type ProductUncheckedUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyProductId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    handle?: NullableStringFieldUpdateOperationsInput | string | null
    status?: NullableStringFieldUpdateOperationsInput | string | null
    vendor?: NullableStringFieldUpdateOperationsInput | string | null
    productType?: NullableStringFieldUpdateOperationsInput | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    imageCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    images?: ImageUncheckedUpdateManyWithoutProductNestedInput
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutProductNestedInput
  }

  export type ProductUncheckedUpdateManyWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyProductId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    handle?: NullableStringFieldUpdateOperationsInput | string | null
    status?: NullableStringFieldUpdateOperationsInput | string | null
    vendor?: NullableStringFieldUpdateOperationsInput | string | null
    productType?: NullableStringFieldUpdateOperationsInput | string | null
    lastSyncedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    imageCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BillingEventUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    webhookDeliveryId?: NullableStringFieldUpdateOperationsInput | string | null
    topic?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    status?: StringFieldUpdateOperationsInput | string
    eventOccurredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BillingEventUncheckedUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    webhookDeliveryId?: NullableStringFieldUpdateOperationsInput | string | null
    topic?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    status?: StringFieldUpdateOperationsInput | string
    eventOccurredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BillingEventUncheckedUpdateManyWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    webhookDeliveryId?: NullableStringFieldUpdateOperationsInput | string | null
    topic?: StringFieldUpdateOperationsInput | string
    shopifySubscriptionId?: NullableStringFieldUpdateOperationsInput | string | null
    plan?: NullableEnumPlanTierFieldUpdateOperationsInput | $Enums.PlanTier | null
    status?: StringFieldUpdateOperationsInput | string
    eventOccurredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    payloadSummary?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ImageCreateManyProductInput = {
    id?: string
    shopId: string
    shopifyImageId: string
    shopifyMediaId?: string | null
    originalUrl: string
    originalFileName?: string | null
    originalFormat?: string | null
    originalWidth?: number | null
    originalHeight?: number | null
    originalSizeBytes?: number | null
    optimizedUrl?: string | null
    optimizedFileName?: string | null
    optimizedFormat?: string | null
    optimizedWidth?: number | null
    optimizedHeight?: number | null
    optimizedSizeBytes?: number | null
    compressionPercent?: number | null
    savedBytes?: number | null
    status?: $Enums.ImageStatus
    optimizedAt?: Date | string | null
    lastError?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type OptimizationJobCreateManyProductInput = {
    id?: string
    shopId: string
    imageId: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ImageUpdateWithoutProductInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    shop?: ShopUpdateOneRequiredWithoutImagesNestedInput
    optimizationJobs?: OptimizationJobUpdateManyWithoutImageNestedInput
  }

  export type ImageUncheckedUpdateWithoutProductInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    optimizationJobs?: OptimizationJobUncheckedUpdateManyWithoutImageNestedInput
  }

  export type ImageUncheckedUpdateManyWithoutProductInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    shopifyImageId?: StringFieldUpdateOperationsInput | string
    shopifyMediaId?: NullableStringFieldUpdateOperationsInput | string | null
    originalUrl?: StringFieldUpdateOperationsInput | string
    originalFileName?: NullableStringFieldUpdateOperationsInput | string | null
    originalFormat?: NullableStringFieldUpdateOperationsInput | string | null
    originalWidth?: NullableIntFieldUpdateOperationsInput | number | null
    originalHeight?: NullableIntFieldUpdateOperationsInput | number | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedUrl?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFileName?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedFormat?: NullableStringFieldUpdateOperationsInput | string | null
    optimizedWidth?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedHeight?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    status?: EnumImageStatusFieldUpdateOperationsInput | $Enums.ImageStatus
    optimizedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastError?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationJobUpdateWithoutProductInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    image?: ImageUpdateOneRequiredWithoutOptimizationJobsNestedInput
    shop?: ShopUpdateOneRequiredWithoutOptimizationJobsNestedInput
  }

  export type OptimizationJobUncheckedUpdateWithoutProductInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    imageId?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationJobUncheckedUpdateManyWithoutProductInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    imageId?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationJobCreateManyImageInput = {
    id?: string
    shopId: string
    productId: string
    status?: $Enums.JobStatus
    targetFormat?: string | null
    quality?: number | null
    startedAt?: Date | string | null
    completedAt?: Date | string | null
    originalSizeBytes?: number | null
    optimizedSizeBytes?: number | null
    savedBytes?: number | null
    compressionPercent?: number | null
    errorMessage?: string | null
    retryCount?: number
    workerId?: string | null
    leaseToken?: string | null
    leaseExpiresAt?: Date | string | null
    heartbeatAt?: Date | string | null
    nextRunAt?: Date | string | null
    maxRetries?: number
    lastErrorAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type OptimizationJobUpdateWithoutImageInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    product?: ProductUpdateOneRequiredWithoutOptimizationJobsNestedInput
    shop?: ShopUpdateOneRequiredWithoutOptimizationJobsNestedInput
  }

  export type OptimizationJobUncheckedUpdateWithoutImageInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    productId?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OptimizationJobUncheckedUpdateManyWithoutImageInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    productId?: StringFieldUpdateOperationsInput | string
    status?: EnumJobStatusFieldUpdateOperationsInput | $Enums.JobStatus
    targetFormat?: NullableStringFieldUpdateOperationsInput | string | null
    quality?: NullableIntFieldUpdateOperationsInput | number | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    originalSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    optimizedSizeBytes?: NullableIntFieldUpdateOperationsInput | number | null
    savedBytes?: NullableIntFieldUpdateOperationsInput | number | null
    compressionPercent?: NullableFloatFieldUpdateOperationsInput | number | null
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    retryCount?: IntFieldUpdateOperationsInput | number
    workerId?: NullableStringFieldUpdateOperationsInput | string | null
    leaseToken?: NullableStringFieldUpdateOperationsInput | string | null
    leaseExpiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    heartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    nextRunAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    maxRetries?: IntFieldUpdateOperationsInput | number
    lastErrorAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }



  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}