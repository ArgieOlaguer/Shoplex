// In a real production app, these should be environment variables.
// However, for this demo environment, we are using the provided credentials directly.

export const SUPABASE_URL = 'https://oxqogqlimyotqoannuoh.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im94cW9ncWxpbXlvdHFvYW5udW9oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NzMyNTAsImV4cCI6MjA4MTU0OTI1MH0.hJYyLLmkztvOtrIqhfEiRueBsEbV_6Ss1jBAWt9nY-s';

// Table name needs to match exactly as it is in the database (case-sensitive if quoted)
export const TABLE_NAME = 'Products'; 

export const PAGE_SIZE = 2000; // Set max records per view to 2000