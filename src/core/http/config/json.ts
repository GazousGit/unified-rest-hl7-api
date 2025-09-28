import express from 'express';

export function jsonParser() {
  return express.json({
    limit: '1mb',
    strict: true
  });
}
