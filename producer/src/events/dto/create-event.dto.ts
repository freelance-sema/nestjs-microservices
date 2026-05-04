import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsObject, IsOptional } from 'class-validator';

export class CreateEventDto {
  @ApiProperty({
    description: 'Event type identifier',
    example: 'user.registered',
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description: 'Event payload data',
    example: { userId: '123', email: 'user@example.com' },
  })
  @IsObject()
  @IsNotEmpty()
  payload: Record<string, unknown>;

  @ApiProperty({
    description: 'Optional source service identifier',
    example: 'auth-service',
    required: false,
  })
  @IsString()
  @IsOptional()
  source?: string;
}
