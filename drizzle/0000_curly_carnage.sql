CREATE TABLE `customers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`address` text DEFAULT '' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`tag` text DEFAULT 'Regular' NOT NULL,
	`createdAt` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_customers_name` ON `customers` (`name`);--> statement-breakpoint
CREATE TABLE `followups` (
	`id` text PRIMARY KEY NOT NULL,
	`customerId` text NOT NULL,
	`title` text NOT NULL,
	`dueDate` text NOT NULL,
	`done` integer DEFAULT 0 NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_followups_customer` ON `followups` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_followups_due` ON `followups` (`done`,`dueDate`);--> statement-breakpoint
CREATE TABLE `orders` (
	`number` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id` text NOT NULL,
	`customerId` text NOT NULL,
	`vehicleId` text NOT NULL,
	`service` text NOT NULL,
	`status` text DEFAULT 'Scheduled' NOT NULL,
	`dueDate` text DEFAULT '' NOT NULL,
	`estimate` integer DEFAULT 0 NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`vehicleId`) REFERENCES `vehicles`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_id_unique` ON `orders` (`id`);--> statement-breakpoint
CREATE INDEX `idx_orders_customer` ON `orders` (`customerId`);--> statement-breakpoint
CREATE INDEX `idx_orders_vehicle` ON `orders` (`vehicleId`);--> statement-breakpoint
CREATE INDEX `idx_orders_status_due` ON `orders` (`status`,`dueDate`);--> statement-breakpoint
CREATE TABLE `vehicles` (
	`id` text PRIMARY KEY NOT NULL,
	`customerId` text NOT NULL,
	`year` integer NOT NULL,
	`make` text NOT NULL,
	`model` text NOT NULL,
	`plate` text DEFAULT '' NOT NULL,
	`vin` text DEFAULT '' NOT NULL,
	`mileage` integer DEFAULT 0 NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_vehicles_customer` ON `vehicles` (`customerId`);