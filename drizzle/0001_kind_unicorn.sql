CREATE TABLE `repairTemplates` (
	`id` text PRIMARY KEY NOT NULL,
	`year` integer NOT NULL,
	`make` text NOT NULL,
	`model` text NOT NULL,
	`engine` text DEFAULT '' NOT NULL,
	`service` text NOT NULL,
	`laborHours` real DEFAULT 0 NOT NULL,
	`laborRate` integer DEFAULT 0 NOT NULL,
	`parts` text DEFAULT '[]' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`createdAt` text NOT NULL,
	`updatedAt` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `shopSettings` (
	`id` text PRIMARY KEY NOT NULL,
	`laborRate` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE `orders` ADD `estimateMode` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `laborHours` real DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `laborRate` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `parts` text DEFAULT '[]' NOT NULL;