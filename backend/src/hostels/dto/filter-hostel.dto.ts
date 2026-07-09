import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

// Public browse/filter query params (FR-1 Guest Access, FR-2 Proximity Filtering).
export class FilterHostelDto {
  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  university?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxDistanceKm?: number;
}
