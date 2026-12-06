import { Module } from "@nestjs/common";
import { StudentController } from "./student.controller";
import { FacultyController } from "./faculty.controller";
import { ExamsController } from "./exams.controller";
import { FinanceController } from "./finance.controller";

@Module({
  controllers: [StudentController, FacultyController, ExamsController, FinanceController],
})
export class PortalModule {}
