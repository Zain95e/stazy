import {
  IsArray,
  IsNumber,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class RoomInputDto {
  @IsString()
  roomType: string;

  @IsNumber()
  pricePerMonth: number;

  @IsNumber()
  totalCapacity: number;
}

export class CreateHostelDto {
  @IsString()
  @MinLength(3)
  name: string;

  @IsString()
  description: string;

  @IsString()
  city: string;

  @IsString()
  address: string;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsString()
  nearestUniversity: string;

  @IsNumber()
  distanceToUniversityKm: number;

  @IsArray()
  @IsString({ each: true })
  amenities: string[];

  @IsArray()
  @IsString({ each: true })
  imageUrls: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoomInputDto)
  rooms: RoomInputDto[];
}
