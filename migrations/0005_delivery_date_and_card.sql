ALTER TABLE `order_items` ADD `delivery_dates` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `delivery_date` text;--> statement-breakpoint
ALTER TABLE `orders` ADD `card` text;--> statement-breakpoint
CREATE INDEX `orders_delivery_idx` ON `orders` (`deleted_at`,`delivery_date`);