// Simplified CNN service that simulates image analysis without TensorFlow.js
class CNNService {
  constructor() {
    this.isModelLoaded = true; // Simulate loaded model
    this.documentTypes = [
      'Marks Memo',
      'ID Card', 
      'Certificate',
      'Application Form',
      'Transcript',
      'Other'
    ];
  }

  // Simulate loading the model
  async loadModel() {
    console.log('Simulated CNN model loaded');
    this.isModelLoaded = true;
  }

  // Simulate image analysis
  async analyzeImageBuffer(buffer) {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate random results for demonstration
    const randomIndex = Math.floor(Math.random() * this.documentTypes.length);
    const confidence = 0.75 + Math.random() * 0.25; // Random confidence between 0.75 and 1.0
    
    const documentType = this.documentTypes[randomIndex];
    const features = this.getDocumentFeatures(documentType);
    
    return {
      documentType,
      confidence: parseFloat(confidence.toFixed(4)),
      features
    };
  }

  // Get features based on document type
  getDocumentFeatures(documentType) {
    const featureMap = {
      'Marks Memo': ['Student Name', 'Roll Number', 'Subject Marks', 'Total Marks', 'Grade', 'Semester'],
      'ID Card': ['Photo', 'Student Name', 'ID Number', 'Department', 'Batch', 'Signature'],
      'Certificate': ['Issuing Authority', 'Recipient Name', 'Date', 'Signature', 'Seal', 'Certificate Number'],
      'Application Form': ['Personal Details', 'Academic Info', 'Guardian Info', 'Address', 'Signature', 'Date'],
      'Transcript': ['Student Name', 'ID Number', 'Courses', 'Grades', 'Credits', 'GPA'],
      'Other': ['Text Regions', 'Images', 'Signatures', 'Barcodes', 'Logos']
    };
    
    return featureMap[documentType] || [];
  }
}

// Export singleton instance
module.exports = { cnnService: new CNNService() };