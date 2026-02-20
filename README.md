# Warehouse Management System (WMS)

A robust and scalable system designed to automate warehouse operations, including inventory tracking, goods movement, and order management.

## Project Structure
- **/backend**: Spring Boot application (Java 17, Maven, MySQL).
- **/frontend**: Static web interface (HTML, CSS, JavaScript).

---

## Prerequisites
1.  **Java Development Kit (JDK) 17**: Ensure `java -version` shows version 17.
2.  **MySQL Server**: Running on `localhost:3306`.
3.  **Maven**: Installed and added to your PATH (optional if using an IDE like VS Code or IntelliJ).

---

## 1. Database Setup
1.  Open your MySQL terminal or a tool like MySQL Workbench.
2.  Create the database:
    ```sql
    CREATE DATABASE warehousedb;
    ```
3.  Update the database credentials in `backend/src/main/resources/application.properties`:
    ```properties
    spring.datasource.username=YOUR_MYSQL_USERNAME
    spring.datasource.password=YOUR_MYSQL_PASSWORD
    ```

---

## 2. Running the Backend
### Option A: Using Command Line (Maven)
Navigate to the `backend` directory and run:
```bash
cd backend
mvn spring-boot:run
```

### Option B: Using VS Code
1.  Open the `WMS_Project` folder in VS Code.
2.  Install the **Extension Pack for Java** and **Spring Boot Extension Pack**.
3.  Open the `backend` folder.
4.  Find the main application class (usually `WarehouseManagementSystemApplication.java`) and click **Run**.

---

## 3. Running the Frontend
Since the frontend consists of static files, you can simply:
1.  Open `frontend/index.html` in any web browser.
2.  **Using VS Code extension (Live Server)**: Right-click `frontend/index.html` and select "Open with Live Server".
3.  **Using VS Code Launch**: Press `F5` to use the pre-configured "Open index.html" task.

---

## Troubleshooting
- **Port 8080 already in use**: The backend runs on port 8080 by default. Ensure no other service is using it.
- **Database Connection Failure**: Verify MySQL is running and credentials in `application.properties` are correct.
