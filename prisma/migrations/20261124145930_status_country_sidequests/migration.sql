-- CreateTable
CREATE TABLE "Sidequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "profileId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "url" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Sidequest_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "FreelancerProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Sidequest_profileId_idx" ON "Sidequest"("profileId");

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_FreelancerProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "headline" TEXT NOT NULL DEFAULT '',
    "currentStatus" TEXT NOT NULL DEFAULT '',
    "country" TEXT NOT NULL DEFAULT '',
    "bio" TEXT NOT NULL DEFAULT '',
    "category" TEXT NOT NULL DEFAULT '',
    "yearsExperience" INTEGER NOT NULL DEFAULT 0,
    "hourlyRate" INTEGER NOT NULL DEFAULT 0,
    "pricingModel" TEXT NOT NULL DEFAULT 'hourly',
    "minProjectPrice" INTEGER NOT NULL DEFAULT 0,
    "timezone" TEXT NOT NULL DEFAULT '',
    "tzOffset" INTEGER NOT NULL DEFAULT 0,
    "availabilityHoursPerWeek" INTEGER NOT NULL DEFAULT 0,
    "availabilityStatus" TEXT NOT NULL DEFAULT 'available',
    "preferredStartDate" DATETIME,
    "communicationStyle" TEXT NOT NULL DEFAULT '',
    "updateFrequency" TEXT NOT NULL DEFAULT '',
    "revisionApproach" TEXT NOT NULL DEFAULT '',
    "linkedinUrl" TEXT NOT NULL DEFAULT '',
    "portfolioUrl" TEXT NOT NULL DEFAULT '',
    "education" TEXT NOT NULL DEFAULT '',
    "certifications" TEXT NOT NULL DEFAULT '',
    "languages" TEXT NOT NULL DEFAULT '[]',
    "resumeFileId" TEXT,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FreelancerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_FreelancerProfile" ("availabilityHoursPerWeek", "availabilityStatus", "bio", "category", "certifications", "communicationStyle", "education", "headline", "hourlyRate", "id", "languages", "linkedinUrl", "minProjectPrice", "portfolioUrl", "preferredStartDate", "pricingModel", "resumeFileId", "revisionApproach", "timezone", "tzOffset", "updateFrequency", "updatedAt", "userId", "yearsExperience") SELECT "availabilityHoursPerWeek", "availabilityStatus", "bio", "category", "certifications", "communicationStyle", "education", "headline", "hourlyRate", "id", "languages", "linkedinUrl", "minProjectPrice", "portfolioUrl", "preferredStartDate", "pricingModel", "resumeFileId", "revisionApproach", "timezone", "tzOffset", "updateFrequency", "updatedAt", "userId", "yearsExperience" FROM "FreelancerProfile";
DROP TABLE "FreelancerProfile";
ALTER TABLE "new_FreelancerProfile" RENAME TO "FreelancerProfile";
CREATE UNIQUE INDEX "FreelancerProfile_userId_key" ON "FreelancerProfile"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

