CREATE TABLE `visitors` (
	`number` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`who` text NOT NULL,
	`at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `visitors_who` ON `visitors` (`who`);
--> statement-breakpoint
CREATE TABLE `totals` (
	`name` text PRIMARY KEY NOT NULL,
	`n` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `letters` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`words` text NOT NULL,
	`how` text NOT NULL,
	`at` integer NOT NULL,
	`who` text NOT NULL,
	`opening` integer DEFAULT 0 NOT NULL,
	`hidden` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX `letters_seen` ON `letters` (`hidden`, `id`);
--> statement-breakpoint
CREATE TABLE `reports` (
	`letter` integer NOT NULL,
	`who` text NOT NULL,
	PRIMARY KEY(`letter`, `who`)
);
--> statement-breakpoint
CREATE TABLE `recent` (
	`who` text NOT NULL,
	`what` text NOT NULL,
	`at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `recent_who` ON `recent` (`who`, `what`, `at`);
--> statement-breakpoint
CREATE INDEX `recent_at` ON `recent` (`at`);
--> statement-breakpoint
CREATE TABLE `secrets` (
	`name` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `secrets` (`name`, `value`) VALUES ('salt', lower(hex(randomblob(16))));
--> statement-breakpoint
INSERT INTO `totals` (`name`, `n`) VALUES ('characters', 0);
