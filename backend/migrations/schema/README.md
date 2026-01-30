# Database Schema Documentation

This folder contains SQL schema files for all database tables. These files serve as documentation and reference for the database structure.

## Purpose

- **Documentation**: Keep track of all table schemas in one place
- **Reference**: Easy to see the complete structure of each table
- **Version Control**: Track schema changes over time
- **Migration Planning**: Use as reference when creating new migrations

## Files

### `users-table.sql`
Stores user information for the system.
- Created in: `server.js` (createBasicTables function)
- Fields: id, name, email, created_at

### `queue-table.sql`
Stores customer queue entries for the teller system.
- Created in: `server.js` (createBasicTables function)
- Initial fields: id, customer_name, service_type, priority, status, created_at, served_at
- Modified by migrations:
  - `001-add-service-number.js` - Added service_number field
  - `002-add-phone-number.js` - Added phone_number field

## How to Use

1. **When creating a new table**: Add a new `.sql` file with the schema
2. **When modifying a table**: Update the corresponding `.sql` file and add a note about the migration
3. **When planning changes**: Review these files to understand current structure

## Important Notes

- These files are for **documentation only** - they don't automatically create tables
- Actual table creation happens in:
  - `server.js` (createBasicTables function) - for initial tables
  - `migrations/*.js` - for schema modifications
- Always keep these files in sync with actual database structure
- Use `node inspect-database.js` to verify current database structure

## Missing Tables

Based on the admin dashboard, these tables may need to be created:
- `accounts` - Admin user accounts (already exists in database)
- `services` - Service types configuration
- `tellers` - Teller/counter information
- `announcements` - System announcements
- `settings` - Application settings
- `activity_logs` - Activity tracking (shown in admin settings)

## Related Files

- `../inspect-database.js` - Script to inspect current database structure
- `../DATABASE_SCHEMA.md` - Complete database documentation
- `../HOW_TO_CREATE_TABLES.md` - Guide for creating new tables
- `../DATABASE_BEST_PRACTICES.md` - Best practices for database management
