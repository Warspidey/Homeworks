import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Download, FileText, Key } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const WorksheetGenerator = () => {
  const [operations, setOperations] = useState({
    addition: true,
    subtraction: false,
    multiplication: false,
    division: false,
    fractions: false,
    decimals: false,
  });

  const [minValue, setMinValue] = useState(1);
  const [maxValue, setMaxValue] = useState(10);
  const [numProblems, setNumProblems] = useState(10);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(false);

  const operationLabels = {
    addition: "Addition (+)",
    subtraction: "Subtraction (-)",
    multiplication: "Multiplication (×)",
    division: "Division (÷)",
    fractions: "Fractions",
    decimals: "Decimals",
  };

  const handleOperationChange = (operation) => {
    setOperations((prev) => ({
      ...prev,
      [operation]: !prev[operation],
    }));
  };

  const generateWorksheet = async () => {
    const selectedOps = Object.keys(operations).filter((op) => operations[op]);

    if (selectedOps.length === 0) {
      toast.error("Please select at least one operation");
      return;
    }

    if (minValue > maxValue) {
      toast.error("Minimum value cannot be greater than maximum value");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/generate-worksheet`, {
        operations: selectedOps,
        min_value: minValue,
        max_value: maxValue,
        num_problems: numProblems,
      });
      setProblems(response.data.problems);
      toast.success("Worksheet generated successfully!");
    } catch (error) {
      console.error("Error generating worksheet:", error);
      toast.error("Failed to generate worksheet");
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async (isAnswerKey = false) => {
    const selectedOps = Object.keys(operations).filter((op) => operations[op]);

    if (selectedOps.length === 0) {
      toast.error("Please select at least one operation");
      return;
    }

    try {
      const endpoint = isAnswerKey ? "/generate-answer-key" : "/generate-pdf";
      const response = await axios.post(
        `${API}${endpoint}`,
        {
          operations: selectedOps,
          min_value: minValue,
          max_value: maxValue,
          num_problems: numProblems,
        },
        {
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = isAnswerKey ? "answer_key.pdf" : "math_worksheet.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success(
        isAnswerKey
          ? "Answer key downloaded successfully!"
          : "Worksheet downloaded successfully!"
      );
    } catch (error) {
      console.error("Error downloading PDF:", error);
      toast.error("Failed to download PDF");
    }
  };

  useEffect(() => {
    generateWorksheet();
  }, []);

  return (
    <div className="min-h-screen bg-[hsl(210,20%,98%)]">
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-screen">
        {/* Left Sidebar - Controls */}
        <div className="md:col-span-4 lg:col-span-3 bg-white border-r border-gray-200 p-6 md:p-8 space-y-8 overflow-y-auto">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[hsl(222.2,84%,4.9%)] font-['Manrope',sans-serif]">
              MathGenius
            </h1>
            <p className="mt-2 text-base text-[hsl(215.4,16.3%,46.9%)] font-['Inter',sans-serif]">
              Create custom math worksheets
            </p>
          </div>

          <Separator />

          {/* Problem Types */}
          <Card data-testid="problem-types-card">
            <CardHeader>
              <CardTitle className="text-xl font-semibold font-['Manrope',sans-serif]">Problem Types</CardTitle>
              <CardDescription className="font-['Inter',sans-serif]">Select the operations to include</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.keys(operations).map((operation) => (
                <div key={operation} className="flex items-center space-x-3">
                  <Checkbox
                    data-testid={`operation-${operation}-checkbox`}
                    id={operation}
                    checked={operations[operation]}
                    onCheckedChange={() => handleOperationChange(operation)}
                  />
                  <Label
                    htmlFor={operation}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer font-['Inter',sans-serif]"
                  >
                    {operationLabels[operation]}
                  </Label>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Difficulty Range */}
          <Card data-testid="difficulty-range-card">
            <CardHeader>
              <CardTitle className="text-xl font-semibold font-['Manrope',sans-serif]">Number Range</CardTitle>
              <CardDescription className="font-['Inter',sans-serif]">Set the difficulty level (Max: 1000)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="minValue" className="font-['Inter',sans-serif]">Minimum Value</Label>
                <Input
                  data-testid="min-value-input"
                  id="minValue"
                  type="number"
                  min="1"
                  max="1000"
                  value={minValue}
                  onChange={(e) => setMinValue(parseInt(e.target.value) || 1)}
                  className="font-['Manrope',sans-serif]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxValue" className="font-['Inter',sans-serif]">Maximum Value</Label>
                <Input
                  data-testid="max-value-input"
                  id="maxValue"
                  type="number"
                  min="1"
                  max="1000"
                  value={maxValue}
                  onChange={(e) => setMaxValue(parseInt(e.target.value) || 10)}
                  className="font-['Manrope',sans-serif]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Number of Problems */}
          <Card data-testid="num-problems-card">
            <CardHeader>
              <CardTitle className="text-xl font-semibold font-['Manrope',sans-serif]">Worksheet Size</CardTitle>
              <CardDescription className="font-['Inter',sans-serif]">Number of problems to generate (Max: 50)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="numProblems" className="font-['Inter',sans-serif]">Number of Problems</Label>
                <Input
                  data-testid="num-problems-input"
                  id="numProblems"
                  type="number"
                  min="1"
                  max="50"
                  value={numProblems}
                  onChange={(e) => setNumProblems(parseInt(e.target.value) || 10)}
                  className="font-['Manrope',sans-serif]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              data-testid="generate-button"
              onClick={generateWorksheet}
              disabled={loading}
              className="w-full h-11 bg-[hsl(222.2,47.4%,11.2%)] hover:bg-[hsl(222.2,47.4%,11.2%)]/90 text-white rounded-md shadow-sm transition-all active:scale-95 font-['Inter',sans-serif]"
            >
              <FileText className="mr-2 h-5 w-5" />
              {loading ? "Generating..." : "Generate Preview"}
            </Button>
            <Button
              data-testid="download-worksheet-button"
              onClick={() => downloadPDF(false)}
              variant="secondary"
              className="w-full h-11 rounded-md transition-all active:scale-95 font-['Inter',sans-serif]"
            >
              <Download className="mr-2 h-5 w-5" />
              Download Worksheet
            </Button>
            <Button
              data-testid="download-answer-key-button"
              onClick={() => downloadPDF(true)}
              variant="outline"
              className="w-full h-11 rounded-md transition-all active:scale-95 font-['Inter',sans-serif]"
            >
              <Key className="mr-2 h-5 w-5" />
              Download Answer Key
            </Button>
          </div>
        </div>

        {/* Right Side - Preview */}
        <div className="md:col-span-8 lg:col-span-9 p-6 md:p-12 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold tracking-tight text-[hsl(222.2,84%,4.9%)] font-['Manrope',sans-serif]">
                Worksheet Preview
              </h2>
              <p className="mt-1 text-sm text-[hsl(215.4,16.3%,46.9%)] font-['Inter',sans-serif]">
                This is how your worksheet will look when printed
              </p>
            </div>

            {/* Paper Preview */}
            <div
              data-testid="worksheet-preview"
              className="bg-white shadow-lg border border-gray-200 w-full mx-auto p-12 rounded-lg"
              style={{ minHeight: "600px" }}
            >
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-[hsl(222.2,84%,4.9%)] mb-4 font-['Manrope',sans-serif]">
                  Math Worksheet
                </h1>
                <div className="space-y-2 text-sm text-[hsl(215.4,16.3%,46.9%)] font-['Inter',sans-serif]">
                  <p>Date: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
                  <p>Name: _______________________________</p>
                </div>
              </div>

              <Separator className="my-8" />

              {problems.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-[hsl(215.4,16.3%,56.9%)] font-['Inter',sans-serif]">
                    Click "Generate Preview" to see your worksheet
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                  {problems.map((problem, index) => (
                    <div
                      key={index}
                      data-testid={`problem-${index}`}
                      className="flex items-center space-x-2 font-['Manrope',sans-serif]"
                    >
                      <span className="text-sm text-[hsl(215.4,16.3%,46.9%)] min-w-[2rem]">
                        {index + 1}.
                      </span>
                      <span className="text-lg text-[hsl(222.2,84%,4.9%)]">
                        {problem.question}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorksheetGenerator;