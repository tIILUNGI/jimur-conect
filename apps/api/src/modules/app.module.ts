import { Module, Controller, Get } from '@nestjs/common';
@Controller('health') class HealthController { @Get() check(){ return {status:'ok', service:'jimur-conect-api'}; } }
@Module({controllers:[HealthController]}) export class AppModule {}
