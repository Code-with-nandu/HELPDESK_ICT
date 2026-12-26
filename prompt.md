# HELP DESK AI AUTOMATION — NANOBROWSER MASTER INSTRUCTIONS
STEP 1 — OPEN WHATSAPP
Open WhatsApp Web.
Search mobile number: +91 98697 51192.
Verify contact name: ICT Arvind.
Open the contact chat.
Find the relevant message containing "NT".
Extract the complete original message.
# STEP 2 — EXTRACT ONE TICKET
Extract these fields:
Location
Department
Issue / Requirements
User
Assignee
Status
Rules:
Preserve the original WhatsApp message exactly.
Do not invent missing information.
If a field is missing, write "Not available".
Process one NT ticket at a time.
# STEP 3 — SEND TO CHATGPT
Open ChatGPT.
Open the designated recent conversation:
"Historical Ticket Database"
Paste:
Complete extracted ticket information.
Original WhatsApp message.
Ask ChatGPT to search the uploaded historical CSV database.
Find the TOP 5 most relevant similar historical tickets.
# STEP 4 — HISTORICAL TICKET ANALYSIS
For each of the 5 similar tickets, retrieve:
Ticket ID
Summary
Organization
Department
Location
Category
Priority
Assignee
Status
Original problem description
Resolution / Solution (if available)
Ask ChatGPT to:
Compare the new WhatsApp issue with historical tickets.
Identify recurring problems.
Recommend an appropriate category and priority.
Recommend a suitable assignee based on historical assignments.
Explain the recommendations.
Never invent missing historical information.
# STEP 5 — PREPARE NEW TICKET
Use BOTH:
Original WhatsApp message and extracted information.
Analysis of the TOP 5 similar historical tickets.
Prepare a complete new Helpdesk Ticket Draft containing:
Organization
Department
POC
Reported By
Priority
Category
Location / Venue
Assignee
Summary
Detailed Description
Recommended Troubleshooting
Historical Reference (5 similar Ticket IDs)
Do not automatically submit the ticket.

Peste tow thing 
# one detils  is from whats up  
# 2nd detils from chat gpt 



Overdue Ticket – Calculation Rules (IST)
Tickets remain under Open Tickets until the next calendar day ends at midnight (12:00 AM). (IST – Asia/Kolkata).
Only tickets that are still in Open status move to Overdue Tickets.
Example: ticket created on 25/12/2026
25/12/2026: remains Open · 26/12/2026: remains Open throughout the day · 27/12/2026 at 12:00 AM: if still Open, moves to Overdue Tickets.


# Overdue Ticket – Calculation New Rules (IST)
Tickets remain under Open Tickets until the next 24 hr  from the ticket creatation time. (IST – Asia/Kolkata).
Only tickets that are still in Open status move to Overdue Tickets.
Example: ticket created on 26/12/2026 at 8 am 
26/12/2026: remains Open · 26/12/2026: remains Open throughout the day · 27/12/2026 at 08:00 AM: if still Open, moves to Overdue Tickets.
 create a promt for me newoverdie tickt rule 

# rearange the uI DeskFlow · Project Management Create New Project page

"Project Header Name
Generated if left blank"
Remove this part 

Then rearrange the uI
#Left side 
Project Name *
Project Manager
Team Members
Start date 
# Rigt Side :
Organization *
Select department
Select organization
End date 

#Full Para 
Project status 
Project description

Remarks 

remaing are same 

prompt are requerd







Department




Select manager
Project Priority

Medium
Project Status

Planning
Location / Venue
Search location...
Start Date

26-12-2026
Expected End Date

dd-mm-yyyy
Project Description

Team Members
Click to assign team members…
▾
Remarks

