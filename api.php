<?php
// BCA Smart Attendance - PHP MySQL API Engine
// Designed for seamless integration with XAMPP MySQL database

// 1. Set standard CORS & JSON response headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

// Handle OPTIONS preflight requests gracefully
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 2. Establish PDO database connection pool (Default XAMPP parameters)
$host = "localhost";
$db = "bca_attendance_db";
$user = "root";
$pass = "";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (PDOException $e) {
    // Return graceful JSON warning to activate LocalStorage backup mirrors
    http_response_code(200); // Keep code 200 so the fetch() doesn't throw uncatchable client-side network exceptions
    echo json_encode([
        "success" => false,
        "database" => "offline",
        "error" => "MySQL connection failed: " . $e->getMessage()
    ]);
    exit();
}

// 3. Dispatch incoming requests based on targeted actions
$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    
    // FETCH STUDENT ROSTER
    case 'get_students':
        try {
            $stmt = $pdo->query("SELECT * FROM students ORDER BY id ASC");
            $students = $stmt->fetchAll();
            echo json_encode([
                "success" => true,
                "database" => "online",
                "students" => $students
            ]);
        } catch (Exception $e) {
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    // INSERT OR UPDATE STUDENT DATA
    case 'save_student':
        try {
            $input = json_decode(file_get_contents("php://input"), true);
            if (!$input || empty($input['id']) || empty($input['name'])) {
                throw new Exception("Required parameters name and roll ID are missing!");
            }

            $stmt = $pdo->prepare("
                INSERT INTO students (id, name, semester, attendance) 
                VALUES (:id, :name, :semester, :attendance)
                ON DUPLICATE KEY UPDATE 
                  name = :name, 
                  semester = :semester, 
                  attendance = :attendance
            ");

            $stmt->execute([
                'id' => $input['id'],
                'name' => $input['name'],
                'semester' => $input['semester'],
                'attendance' => intval($input['attendance'])
            ]);

            echo json_encode(["success" => true, "message" => "Student record synchronized successfully in MySQL."]);
        } catch (Exception $e) {
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    // REMOVE STUDENT PROFILE
    case 'delete_student':
        try {
            $input = json_decode(file_get_contents("php://input"), true);
            if (!$input || empty($input['id'])) {
                throw new Exception("Student roll ID required for deletion!");
            }

            $stmt = $pdo->prepare("DELETE FROM students WHERE id = :id");
            $stmt->execute(['id' => $input['id']]);

            echo json_encode(["success" => true, "message" => "Student record removed successfully from MySQL."]);
        } catch (Exception $e) {
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    // PERSIST ATTENDANCE LOGS AND COMPUTE RATIOS
    case 'save_attendance':
        try {
            $input = json_decode(file_get_contents("php://input"), true);
            if (!$input || empty($input['lecture_date']) || empty($input['subject']) || empty($input['records'])) {
                throw new Exception("Incomplete attendance ledger details received!");
            }

            $lecture_date = $input['lecture_date'];
            $subject = $input['subject'];
            $semester = $input['semester'];
            $records = $input['records']; // id => status ('Present' or 'Absent')

            $pdo->beginTransaction();

            $stmtLog = $pdo->prepare("
                INSERT INTO attendance_logs (lecture_date, subject, semester, student_id, status) 
                VALUES (:lecture_date, :subject, :semester, :student_id, :status)
            ");

            $stmtStats = $pdo->prepare("
                SELECT COUNT(*) as total, SUM(CASE WHEN status='Present' THEN 1 ELSE 0 END) as present 
                FROM attendance_logs 
                WHERE student_id = :student_id
            ");

            $stmtUpdateAtt = $pdo->prepare("UPDATE students SET attendance = :attendance WHERE id = :id");

            foreach ($records as $student_id => $status) {
                // 1. Insert attendance logs entry
                $stmtLog->execute([
                    'lecture_date' => $lecture_date,
                    'subject' => $subject,
                    'semester' => $semester,
                    'student_id' => $student_id,
                    'status' => $status
                ]);

                // 2. Retrieve dynamic performance ratios
                $stmtStats->execute(['student_id' => $student_id]);
                $stats = $stmtStats->fetch();

                if ($stats && $stats['total'] > 0) {
                    $newPercent = round(($stats['present'] / $stats['total']) * 100);
                    // 3. Recalculate and update the student's average attendance level
                    $stmtUpdateAtt->execute([
                        'attendance' => $newPercent,
                        'id' => $student_id
                    ]);
                }
            }

            $pdo->commit();

            // Fetch newly updated student records to sync local state immediately
            $stmtAll = $pdo->query("SELECT * FROM students ORDER BY id ASC");
            $updatedStudents = $stmtAll->fetchAll();

            echo json_encode([
                "success" => true,
                "message" => "Attendance sheet saved, and metrics successfully recompiled in MySQL.",
                "students" => $updatedStudents
            ]);
        } catch (Exception $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    // FETCH SUBJECTS LIST
    case 'get_subjects':
        try {
            $stmt = $pdo->query("SELECT * FROM subjects ORDER BY semester ASC, code ASC");
            $subjects = $stmt->fetchAll();
            echo json_encode([
                "success" => true,
                "database" => "online",
                "subjects" => $subjects
            ]);
        } catch (Exception $e) {
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    // SAVE OR UPDATE A SUBJECT
    case 'save_subject':
        try {
            $input = json_decode(file_get_contents("php://input"), true);
            if (!$input || empty($input['code']) || empty($input['name']) || empty($input['semester'])) {
                throw new Exception("Required parameters code, name, and semester are missing!");
            }

            $stmt = $pdo->prepare("
                INSERT INTO subjects (code, name, semester) 
                VALUES (:code, :name, :semester)
                ON DUPLICATE KEY UPDATE 
                  name = :name, 
                  semester = :semester
            ");

            $stmt->execute([
                'code' => $input['code'],
                'name' => $input['name'],
                'semester' => $input['semester']
            ]);

            echo json_encode(["success" => true, "message" => "Subject synchronized successfully in MySQL."]);
        } catch (Exception $e) {
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    // DELETE A SUBJECT
    case 'delete_subject':
        try {
            $input = json_decode(file_get_contents("php://input"), true);
            if (!$input || empty($input['code'])) {
                throw new Exception("Subject code required for deletion!");
            }

            $stmt = $pdo->prepare("DELETE FROM subjects WHERE code = :code");
            $stmt->execute(['code' => $input['code']]);

            echo json_encode(["success" => true, "message" => "Subject removed successfully from MySQL."]);
        } catch (Exception $e) {
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    default:
        http_response_code(404);
        echo json_encode(["success" => false, "error" => "Unsupported API endpoint operation requested."]);
        break;
}
?>
