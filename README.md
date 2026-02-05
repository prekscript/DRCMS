# Disaster Response and Management System (DRMS)

## Project Overview

The **Disaster Response and Management System (DRMS)** is a web-based, role-driven platform designed to improve disaster preparedness, reporting, response coordination, and relief management.  
The system integrates real-time incident reporting, GIS-based visualization, communication channels, and a machine learning–based disaster prediction module to support proactive and efficient disaster management.

The platform enables collaboration between **citizens, authorities, emergency responders, and administrators** through a unified and secure system.

---

## Problem Statement

Traditional disaster management systems suffer from several limitations:

- Delayed disaster reporting and verification
- Lack of real-time situational awareness
- Poor coordination between authorities and responders
- Absence of predictive analysis for early warning
- Limited transparency in relief donation and resource allocation

These issues lead to slower response times, inefficient resource usage, and increased loss of life and property.

---

## Problem It Solves

This system addresses the above challenges by:

- Allowing **citizens to report disasters instantly**
- Enabling **authorities to verify and prioritize incidents**
- Providing **real-time monitoring of disaster response**
- Offering **predictive disaster risk assessment using ML**
- Supporting **transparent disaster relief and donations**
- Visualizing incidents through an **interactive live map**

---

## Target Users (Personas)

### 1. Citizen
- Reports disaster incidents
- Views live disaster map and alerts
- Tracks reported incident status
- Contributes donations or volunteers

### 2. Authority (Government / Disaster Control)
- Verifies and validates citizen reports
- Assigns severity and response teams
- Monitors disaster response progress
- Issues emergency alerts

### 3. Emergency Responder
- Views assigned disaster incidents
- Updates rescue and response status
- Communicates with authorities and teams

### 4. Administrator
- Manages user roles and access
- Oversees system configuration
- Monitors overall system analytics

---

## Vision Statement

> To build a reliable, scalable, and intelligent disaster management platform that enhances preparedness, enables real-time coordination, and leverages predictive analytics to minimize disaster impact and improve community resilience.

---

## Key Features and Goals

### Core Features
- Role-Based Access Control (RBAC)
- Citizen disaster incident reporting
- Incident verification and prioritization
- Real-time GIS-based disaster map
- Multi-user communication system
- Disaster response monitoring dashboard
- Relief donation and volunteering system

### Intelligent Features
- Machine learning–based disaster prediction
- Early warning alerts
- Historical incident analytics

### System Goals
- Faster disaster response time
- Improved coordination between stakeholders
- Increased transparency and accountability
- Proactive disaster risk mitigation

---

## Machine Learning Integration

The system includes a **Prediction Engine** implemented as a separate Python microservice.

### ML Workflow
1. Environmental and historical data is sent from the backend
2. ML model processes the input and predicts disaster risk level
3. Backend receives prediction results via REST API
4. Frontend displays predictions as warnings, alerts, or map indicators

This modular design ensures scalability and technology independence.

---

## Success Metrics

The success of the system will be measured by:

- Reduction in incident response time
- Accuracy of disaster risk predictions
- Number of successfully verified incidents
- User adoption across different roles
- Transparency in donation and relief tracking
- System availability and real-time performance

---

## Assumptions

- Users have access to the internet
- Citizens provide accurate incident details
- Authorities actively monitor and verify reports
- Environmental data (if used) is reliable
- Initial ML predictions are advisory, not absolute

---

## Constraints

- No real-time IoT sensor integration in current version
- Prediction accuracy depends on available data quality
- Payment gateway for donations may be simulated
- System deployment is limited to local or academic environments
- Advanced AI automation is outside current scope

---

## System Architecture Overview

