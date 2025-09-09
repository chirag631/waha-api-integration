// generated-with-ai
import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({ description: 'HTTP status code' })
  statusCode: number;

  @ApiProperty({ description: 'Error message' })
  message: string;

  @ApiProperty({ description: 'Error code/type' })
  error: string;

  @ApiProperty({ description: 'Timestamp of the error' })
  timestamp: string;

  @ApiProperty({ description: 'Request path that caused the error' })
  path: string;

  @ApiProperty({ 
    description: 'Validation errors (if applicable)',
    required: false,
    type: [String],
  })
  details?: string[];
}
