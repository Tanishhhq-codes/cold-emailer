import pypdf
import re
import json

def parse_leads():
    reader = pypdf.PdfReader('HR_LIST 300 (1).pdf')
    full_text = ""
    for page in reader.pages:
        full_text += page.extract_text() + " "
    
    text = re.sub(r'\s+', ' ', full_text).strip()
    
    # Strict lowercase email regex
    email_pattern = r'([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4})'
    emails = list(re.finditer(email_pattern, text))
    print(f"Found {len(emails)} emails with strict lowercase regex.")
    
    leads = []
    for i in range(len(emails)):
        email_match = emails[i]
        email = email_match.group(1)
        email_start = email_match.start()
        email_end = email_match.end()
        
        # Segment before current email
        if i == 0:
            segment = text[:email_start].strip()
        else:
            segment = text[emails[i-1].end():email_start].strip()
            
        # Extract serial and name
        num_matches = list(re.finditer(r'\d+', segment))
        if num_matches:
            last_num_match = num_matches[-1]
            serial = int(last_num_match.group(0))
            name_part = segment[last_num_match.end():].strip()
        else:
            serial = i + 1
            name_part = segment
            
        name = name_part.strip()
        
        # Apply the lowercase shift adjustment
        # Split first name
        name_words = name.split()
        if name_words:
            first_name = name_words[0]
            first_name_lower = first_name.lower()
            
            # Find first_name_lower in the email
            email_user = email.split('@')[0]
            idx = email_user.find(first_name_lower)
            if idx > 0:
                # We need to shift the boundary by idx characters!
                extra = email_user[:idx]
                name = (name + extra).strip()
                email = email[idx:]
                
        leads.append({
            "id": serial,
            "name": name,
            "email": email,
            "segment_before": segment,
            "email_end": email_end
        })
        
    # Now, let's associate Title and Company
    for i in range(len(leads)):
        curr_lead = leads[i]
        if i < len(leads) - 1:
            next_lead = leads[i+1]
            seg = next_lead["segment_before"]
            # Find the serial number of the next lead in seg
            num_matches = list(re.finditer(r'\d+', seg))
            if num_matches:
                title_company = seg[:num_matches[-1].start()].strip()
            else:
                title_company = seg
        else:
            title_company = text[curr_lead["email_end"]:].strip()
            
        curr_lead["title_company"] = title_company.strip(", ")
        
        # Parse title and company from title_company using keywords
        title_keywords = [
            "Associate Director HR", "Head HR", "Vice President - Talent Accelerator", 
            "Associate Vice President Human Resources", "Deputy Head Head HR", "HR-Head",
            "HR & Location Head, India", "Head - Human Resources Global", "Head of Human Resources",
            "Head Of Talent Management", "Operations Leader and Head Transitions, L&DVFI", "Operations Leader and Head Transitions, L&D",
            "Head Recruitments", "Vice President Human Resources", "Sr. HR Executive (Technical Recruitment Head)",
            "Director Talent Acquisition (People Function)", "Head of HR", "Chief People Officer",
            "Chief Human Resources Officer", "Head Of Recruitment & HR Operation", "Associate Director- Talent Solutions",
            "Vice President and Global Head - Human Resources", "Head of HR", "Associate Director, Talent Acquisition",
            "Director- HR", "General Manager & Head HR", "VP - People & Culture", "Director of People Operations, India",
            "Head HR - Global SaaS", "Director - Recruitment & Delivery (US Staffing)", "Head HR (India)",
            "VP - India, ME and APAC HR", "Head Of Human Resources", "HR Head (Generalist)", "Director HR",
            "Director - HR", "Head of Talent Acquisition", "HR Director / Operations Head (India)", "Talent Acquisition Head",
            "Vice President - Human Resources", "Associate Vice President - Human Resources", "Vice President HR",
            "AVP Recruitments", "Associate Director Talent Acquisition", "Human Resources Director",
            "Senior Director, Talent Acquisition", "Human Resources Director", "Director Talent Acquisition",
            "Senior Director Human Resources", "Head - Global HR", "HR Head", "Head HR, Novopay",
            "Senior Director & Regional Head - Human Resources", "Head - Human Resources Management",
            "Senior Director Human Resources", "Head-13x Talent", "PS to Chairman / Director - HR",
            "Global Head Human Resources", "Global HR Head", "Associate Director - Talent Acquisition",
            "HR Director", "VP - HR & Operations I We're Hiring!", "Director, Global head of L&D",
            "CIO & Head of HR", "Head - People & Culture", "Associate Director - HR", "VP - People Operations",
            "Director People Operations", "Chief HR Officer", "Global Head of HR", "Global Head of Talent Acquisition",
            "Executive Vice President - Human Resources", "Head Talent Acquisition", "Lead HR", "Head - People Operations",
            "Head - Human Resources", "Head of People", "Head People & Culture", "VP HR", "AVP HR", "VP - HR",
            "Head- HR", "HR Leader", "Head of Talent", "Head - TA", "Head Talent", "HR Manager",
            "Talent Acquisition Lead", "Head of Talent & Culture"
        ]
        title_keywords.sort(key=len, reverse=True)
        
        title = ""
        company = title_company
        
        matched = False
        for kw in title_keywords:
            if title_company.startswith(kw):
                title = kw
                company = title_company[len(kw):].strip()
                matched = True
                break
                
        if not matched:
            split_keywords = [
                "Human Resources", "Talent Acquisition", "Recruitment", "People & Culture",
                "Talent", "Recruiments", "Leader", "Transitions", "L&D", "Director", "Head",
                "VP", "Vice President", "Manager", "Executive", "Officer", "Generalist", "HR"
            ]
            best_idx = -1
            for skw in split_keywords:
                idx_found = title_company.find(skw)
                if idx_found != -1:
                    end_idx = idx_found + len(skw)
                    if end_idx > best_idx:
                        best_idx = end_idx
            if best_idx != -1 and best_idx < len(title_company):
                title = title_company[:best_idx].strip()
                company = title_company[best_idx:].strip()
            else:
                title = "HR Professional"
                company = title_company
                
        curr_lead["title"] = title
        curr_lead["company"] = company.strip(", ")
        
        # Clean up transient fields
        del curr_lead["segment_before"]
        del curr_lead["email_end"]
        
    print(f"Parsed {len(leads)} leads successfully.")
    with open('parsed_leads.json', 'w') as f:
        json.dump(leads, f, indent=2)
    print("Saved to parsed_leads.json")
    
    # Print sample
    for lead in leads[:20]:
        print(f"ID {lead['id']}: Name: '{lead['name']}' | Email: '{lead['email']}' | Title: '{lead['title']}' | Company: '{lead['company']}'")

if __name__ == '__main__':
    parse_leads()
