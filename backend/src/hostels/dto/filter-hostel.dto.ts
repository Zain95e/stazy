import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

// Public browse/filter query params (FR-1 Guest Access, FR-2 Proximity Filtering).
export class FilterHostelDto {
  // Free-text, typo-tolerant search across name/city/university/address (see
  // HostelsService#browse — uses pg_trgm similarity with an ILIKE fallback).
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxDistanceKm?: number;
}
