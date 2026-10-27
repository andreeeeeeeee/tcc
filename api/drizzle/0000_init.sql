CREATE TABLE "city" (
	"city_id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"state" varchar(2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "match" (
	"match_id" serial PRIMARY KEY NOT NULL,
	"organizer_id" integer NOT NULL,
	"sport_id" integer NOT NULL,
	"location" varchar(200) NOT NULL,
	"date" date NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"min_players" integer NOT NULL,
	"max_players" integer NOT NULL,
	"price_type" varchar(20) NOT NULL,
	"total_price" numeric(10, 2),
	"price_per_person" numeric(10, 2),
	"invite_link" varchar(500),
	"status" varchar(20) DEFAULT 'open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "match_status" CHECK ("match"."status" in ('open', 'cancelled')),
	CONSTRAINT "match_price_type" CHECK ("match"."price_type" in ('fixed', 'variable', 'free')),
	CONSTRAINT "match_player_counts" CHECK ("match"."min_players" >= 1 and "match"."max_players" >= "match"."min_players"),
	CONSTRAINT "match_times" CHECK ("match"."end_time" > "match"."start_time"),
	CONSTRAINT "match_price" CHECK ((
        ("match"."price_type" = 'fixed' and "match"."price_per_person" is not null and "match"."total_price" is null)
        or
        ("match"."price_type" = 'variable' and "match"."total_price" is not null and "match"."price_per_person" is null)
        or
        ("match"."price_type" = 'free' and "match"."price_per_person" is null and "match"."total_price" is null)
      ))
);
--> statement-breakpoint
CREATE TABLE "notification" (
	"notification_id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"match_id" integer,
	"type" varchar(50) NOT NULL,
	"message" text NOT NULL,
	"read" boolean DEFAULT false NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notification_type" CHECK ("notification"."type" in ('match_cancelled', 'withdrawal', 'spot_available'))
);
--> statement-breakpoint
CREATE TABLE "registration" (
	"registration_id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"match_id" integer NOT NULL,
	"status" varchar(20) NOT NULL,
	"registered_at" timestamp with time zone DEFAULT now() NOT NULL,
	"cancelled_at" timestamp with time zone,
	CONSTRAINT "registration_status" CHECK ("registration"."status" in ('confirmed', 'waitlist', 'cancelled'))
);
--> statement-breakpoint
CREATE TABLE "sport" (
	"sport_id" serial PRIMARY KEY NOT NULL,
	"name" varchar(50) NOT NULL,
	CONSTRAINT "sport_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"user_id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"phone" varchar(20) NOT NULL,
	"email" varchar(150) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"role" varchar(20) NOT NULL,
	"city_id" integer NOT NULL,
	"registered_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_role" CHECK ("users"."role" in ('user', 'admin'))
);
--> statement-breakpoint
ALTER TABLE "match" ADD CONSTRAINT "match_organizer_id_users_user_id_fk" FOREIGN KEY ("organizer_id") REFERENCES "public"."users"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match" ADD CONSTRAINT "match_sport_id_sport_sport_id_fk" FOREIGN KEY ("sport_id") REFERENCES "public"."sport"("sport_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_user_id_users_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_match_id_match_match_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."match"("match_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registration" ADD CONSTRAINT "registration_user_id_users_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registration" ADD CONSTRAINT "registration_match_id_match_match_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."match"("match_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_city_id_city_city_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."city"("city_id") ON DELETE restrict ON UPDATE no action;