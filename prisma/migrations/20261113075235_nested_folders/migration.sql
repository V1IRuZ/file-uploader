-- AlterTable
ALTER TABLE "Folder" ADD COLUMN     "parentFolderInt" INTEGER;

-- AddForeignKey
ALTER TABLE "Folder" ADD CONSTRAINT "Folder_parentFolderInt_fkey" FOREIGN KEY ("parentFolderInt") REFERENCES "Folder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
