import requests
import sys
from datetime import datetime
import json

class MathWorksheetAPITester:
    def __init__(self, base_url="https://worksheetmaster.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, response_type="json"):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                
                if response_type == "json" and response.content:
                    try:
                        response_data = response.json()
                        print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                        return True, response_data
                    except:
                        print(f"   Response: Non-JSON content")
                        return True, {}
                elif response_type == "pdf":
                    print(f"   PDF Size: {len(response.content)} bytes")
                    return True, response.content
                else:
                    return True, {}
            else:
                self.tests_passed += 1 if expected_status != 200 else self.tests_passed
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_generate_worksheet_valid(self):
        """Test worksheet generation with valid data"""
        data = {
            "operations": ["addition", "subtraction"],
            "min_value": 1,
            "max_value": 10,
            "num_problems": 5
        }
        return self.run_test("Generate Worksheet - Valid", "POST", "generate-worksheet", 200, data)

    def test_generate_worksheet_all_operations(self):
        """Test worksheet generation with all operations"""
        data = {
            "operations": ["addition", "subtraction", "multiplication", "division", "fractions", "decimals"],
            "min_value": 1,
            "max_value": 20,
            "num_problems": 10
        }
        return self.run_test("Generate Worksheet - All Operations", "POST", "generate-worksheet", 200, data)

    def test_generate_worksheet_no_operations(self):
        """Test worksheet generation with no operations (should fail)"""
        data = {
            "operations": [],
            "min_value": 1,
            "max_value": 10,
            "num_problems": 5
        }
        return self.run_test("Generate Worksheet - No Operations", "POST", "generate-worksheet", 400, data)

    def test_generate_worksheet_invalid_range(self):
        """Test worksheet generation with invalid range (should fail)"""
        data = {
            "operations": ["addition"],
            "min_value": 20,
            "max_value": 10,
            "num_problems": 5
        }
        return self.run_test("Generate Worksheet - Invalid Range", "POST", "generate-worksheet", 400, data)

    def test_generate_worksheet_edge_cases(self):
        """Test worksheet generation with edge cases"""
        data = {
            "operations": ["multiplication"],
            "min_value": 1,
            "max_value": 1000,
            "num_problems": 50
        }
        return self.run_test("Generate Worksheet - Edge Cases", "POST", "generate-worksheet", 200, data)

    def test_generate_pdf_valid(self):
        """Test PDF generation"""
        data = {
            "operations": ["addition", "multiplication"],
            "min_value": 1,
            "max_value": 10,
            "num_problems": 5
        }
        return self.run_test("Generate PDF - Valid", "POST", "generate-pdf", 200, data, "pdf")

    def test_generate_answer_key_valid(self):
        """Test answer key PDF generation"""
        data = {
            "operations": ["subtraction", "division"],
            "min_value": 1,
            "max_value": 10,
            "num_problems": 5
        }
        return self.run_test("Generate Answer Key - Valid", "POST", "generate-answer-key", 200, data, "pdf")

    def test_generate_pdf_no_operations(self):
        """Test PDF generation with no operations (should fail)"""
        data = {
            "operations": [],
            "min_value": 1,
            "max_value": 10,
            "num_problems": 5
        }
        return self.run_test("Generate PDF - No Operations", "POST", "generate-pdf", 400, data)

    def test_fractions_operations(self):
        """Test fractions specifically"""
        data = {
            "operations": ["fractions"],
            "min_value": 1,
            "max_value": 10,
            "num_problems": 3
        }
        success, response = self.run_test("Fractions Operations", "POST", "generate-worksheet", 200, data)
        if success and response:
            print(f"   Sample fraction problems:")
            for i, problem in enumerate(response.get('problems', [])[:2]):
                print(f"     {i+1}. {problem['question']} {problem['answer']}")
        return success, response

    def test_decimals_operations(self):
        """Test decimals specifically"""
        data = {
            "operations": ["decimals"],
            "min_value": 1,
            "max_value": 10,
            "num_problems": 3
        }
        success, response = self.run_test("Decimals Operations", "POST", "generate-worksheet", 200, data)
        if success and response:
            print(f"   Sample decimal problems:")
            for i, problem in enumerate(response.get('problems', [])[:2]):
                print(f"     {i+1}. {problem['question']} {problem['answer']}")
        return success, response

def main():
    print("🧮 Math Worksheet Generator API Testing")
    print("=" * 50)
    
    tester = MathWorksheetAPITester()
    
    # Run all tests
    test_methods = [
        tester.test_api_root,
        tester.test_generate_worksheet_valid,
        tester.test_generate_worksheet_all_operations,
        tester.test_generate_worksheet_no_operations,
        tester.test_generate_worksheet_invalid_range,
        tester.test_generate_worksheet_edge_cases,
        tester.test_generate_pdf_valid,
        tester.test_generate_answer_key_valid,
        tester.test_generate_pdf_no_operations,
        tester.test_fractions_operations,
        tester.test_decimals_operations
    ]
    
    for test_method in test_methods:
        try:
            test_method()
        except Exception as e:
            print(f"❌ Test {test_method.__name__} crashed: {str(e)}")
            tester.failed_tests.append({
                "test": test_method.__name__,
                "error": f"Test crashed: {str(e)}"
            })
    
    # Print summary
    print(f"\n📊 Test Results Summary")
    print("=" * 30)
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed / tester.tests_run * 100):.1f}%")
    
    if tester.failed_tests:
        print(f"\n❌ Failed Tests:")
        for failure in tester.failed_tests:
            error_msg = failure.get('error', f"Expected {failure.get('expected')}, got {failure.get('actual')}")
            print(f"  - {failure['test']}: {error_msg}")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())