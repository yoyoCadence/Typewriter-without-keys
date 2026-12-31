CREATE TABLE `capsules` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`words` text NOT NULL,
	`email` text NOT NULL,
	`year` integer NOT NULL,
	`tongue` text NOT NULL,
	`at` integer NOT NULL,
	`who` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `capsules_one` ON `capsules` (`who`, `words`);
--> statement-breakpoint
CREATE INDEX `capsules_email` ON `capsules` (`email`);
