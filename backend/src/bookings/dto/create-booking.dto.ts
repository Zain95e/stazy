import { IsDateString, IsUUID } from 'class-validator';

export class CreateBookingDto {
  @IsUUID()
  roomId: string;

  @IsDateString()
  moveInDate: string;
}
