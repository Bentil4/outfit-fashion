import { ApiProperty } from '@nestjs/swagger';

export class HealthDto {
  @ApiProperty({ enum: ['ok'] })
  status!: 'ok';

  @ApiProperty({ enum: ['reachable'] })
  database!: 'reachable';

  @ApiProperty({ enum: ['not configured'] })
  queue!: 'not configured';
}
