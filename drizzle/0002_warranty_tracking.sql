ALTER TABLE `orders` ADD `completedDate` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `orders` ADD `warrantyMonths` integer DEFAULT 0 NOT NULL;
