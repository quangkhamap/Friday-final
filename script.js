// Initialize application when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    initializeEventListeners();
}

function initializeEventListeners() {
    const candidateForm = document.getElementById('candidateForm');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const resetBtn = document.getElementById('resetBtn');
    const targetPosition = document.getElementById('targetPosition');
    const customPositionGroup = document.getElementById('customPositionGroup');

    // Form submission
    candidateForm.addEventListener('submit', handleFormSubmit);
    
    // Reset form
    resetBtn.addEventListener('click', resetForm);
    
    // Custom position handling
    targetPosition.addEventListener('change', function() {
        customPositionGroup.style.display = this.value === 'other' ? 'block' : 'none';
        if (this.value !== 'other') {
            document.getElementById('customPosition').value = '';
        }
    });
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    // Get form data
    const formData = getFormData();
    
    // Validate form
    if (!validateForm(formData)) {
        return;
    }
    
    // Show loading
    showLoading();
    
    try {
        // Send data to Watson Chat
        await sendToWatsonChat(formData);
        
        showAlert('Your information has been sent to AI Recruiter! Start chatting now.', 'success');
        
        // Scroll to chat section
        setTimeout(() => {
            document.getElementById('chat').scrollIntoView({ behavior: 'smooth' });
        }, 1000);
        
    } catch (error) {
        console.error('Error:', error);
        showAlert('There was an issue connecting to AI Recruiter. Please try again.', 'error');
    }
}

function getFormData() {
    const targetPosition = document.getElementById('targetPosition').value;
    const customPosition = document.getElementById('customPosition').value;
    
    return {
        personal: {
            fullName: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            location: document.getElementById('location').value
        },
        education: {
            level: document.getElementById('educationLevel').value,
            degree: document.getElementById('degree').value,
            university: document.getElementById('university').value,
            graduationYear: document.getElementById('graduationYear').value,
            gpa: document.getElementById('gpa').value
        },
        experience: {
            totalYears: parseInt(document.getElementById('totalExperience').value),
            currentRole: document.getElementById('currentRole').value,
            currentCompany: document.getElementById('currentCompany').value
        },
        skills: {
            technical: document.getElementById('technicalSkills').value.split(',').map(s => s.trim()).filter(s => s),
            soft: document.getElementById('softSkills').value.split(',').map(s => s.trim()).filter(s => s)
        },
        target: {
            position: targetPosition === 'other' ? customPosition : getPositionDisplayName(targetPosition)
        }
    };
}

function getPositionDisplayName(position) {
    const positionMap = {
        'frontend': 'Frontend Developer',
        'backend': 'Backend Developer',
        'fullstack': 'Fullstack Developer',
        'data-scientist': 'Data Scientist',
        'mobile': 'Mobile Developer'
    };
    return positionMap[position] || position;
}

function validateForm(formData) {
    if (!formData.personal.fullName || !formData.personal.email) {
        showAlert('Please fill in all required fields (Name and Email).', 'error');
        return false;
    }
    
    if (!formData.target.position) {
        showAlert('Please select a target position.', 'error');
        return false;
    }
    
    if (formData.skills.technical.length === 0) {
        showAlert('Please provide at least one technical skill.', 'error');
        return false;
    }
    
    return true;
}

function sendToWatsonChat(formData) {
    return new Promise((resolve, reject) => {
        try {
            const message = formatMessageForWatson(formData);
            
            // Wait for Watson chat to load and send message
            setTimeout(() => {
                // Try to find chat input and send message
                const chatWidget = document.getElementById('watson-chat-widget');
                if (chatWidget && chatWidget.contentWindow) {
                    // This is a simplified approach - actual implementation may vary
                    console.log('Sending to Watson chat:', message);
                }
                
                // For now, we'll just log the message
                console.log('Form data ready for Watson chat:', formData);
                console.log('Formatted message:', message);
                
                resolve();
            }, 2000);
            
        } catch (error) {
            reject(error);
        }
    });
}

function formatMessageForWatson(formData) {
    return `Analyze this candidate profile for ${formData.target.position} position:

CANDIDATE PROFILE:

Personal Information:
- Name: ${formData.personal.fullName}
- Email: ${formData.personal.email}
- Phone: ${formData.personal.phone || 'Not provided'}
- Location: ${formData.personal.location || 'Not provided'}

Education:
- Highest Education: ${formData.education.level}
- Degree: ${formData.education.degree || 'Not provided'}
- University: ${formData.education.university || 'Not provided'}

Experience:
- Total Experience: ${formData.experience.totalYears} years
- Current Role: ${formData.experience.currentRole || 'Not provided'}
- Company: ${formData.experience.currentCompany || 'Not provided'}

Skills:
- Technical: ${formData.skills.technical.join(', ')}
- Soft: ${formData.skills.soft.join(', ') || 'Not provided'}

Please analyze this candidate and provide feedback.`;
}

function showLoading() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const originalText = analyzeBtn.innerHTML;
    
    analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending to AI...';
    analyzeBtn.disabled = true;
    
    // Revert after 3 seconds
    setTimeout(() => {
        analyzeBtn.innerHTML = originalText;
        analyzeBtn.disabled = false;
    }, 3000);
}

function resetForm() {
    document.getElementById('candidateForm').reset();
    document.getElementById('customPositionGroup').style.display = 'none';
    
    showAlert('Form has been reset.', 'info');
}

function showAlert(message, type) {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Add to body
    document.body.appendChild(alert);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alert.parentElement) {
            alert.remove();
        }
    }, 5000);
}

// Export for global access
window.resetForm = resetForm;