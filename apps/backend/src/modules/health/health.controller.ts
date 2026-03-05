import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ApiDefaultResponses } from '@/common/docs/default-response.decorator';
import { prepareResponse } from '@/common/utils/api-response';
import { HealthResponseDto } from './health-response.dto';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiDefaultResponses()
  @ApiOkResponse({ type: HealthResponseDto })
  getHealth() {
    return prepareResponse(200, 'OK', {
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  }
}
