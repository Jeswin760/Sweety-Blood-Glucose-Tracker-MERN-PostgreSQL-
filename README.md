# Sweety-Blood-Glucose-Tracker-MERN-PostgreSQL-
Sweety – Blood Glucose Tracker is a full-stack web application built using React, Node.js, Express.js, and PostgreSQL. It allows users to securely record, monitor, and track blood glucose levels, view reading history, and analyze glucose trends through an intuitive dashboard.
## Assumptions and Technical Decisions

During development, the following assumptions were made:

1. **Glucose Measurement:** Blood glucose readings are recorded in mg/dL.
2. **User Authentication:** Each user can access only their own glucose readings.
3. **Database:** PostgreSQL is used to store user accounts and glucose reading history.
4. **Pagination:** The readings API returns 20 records per page by default.
5. **Dashboard:** Glucose trends are displayed using historical readings stored in the database.
6. **Date and Time:** Reading timestamps are stored consistently and displayed in the user's local time zone.
7. **Development Environment:** Docker Compose is used to run the frontend, backend, and PostgreSQL database.

If any requirement was unclear, a reasonable assumption was made and documented to keep development moving.
