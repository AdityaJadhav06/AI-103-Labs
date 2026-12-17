from reportlab.lib.pagesizes import LETTER
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from pathlib import Path

OUTPUT_DIR = Path(__file__).resolve().parent / "resumes"
OUTPUT_DIR.mkdir(exist_ok=True)

resumes = [
    {
        "file": "profile-1.pdf",
        "name": "Demo Profile 1",
        "role": "Senior Python Backend Developer",
        "email": "demo@example.org",
        "location": "Bengaluru, India",
        "summary": "Backend developer with 5 years of experience building Python APIs and distributed services.",
        "skills": "Python, FastAPI, Django, REST APIs, PostgreSQL, MySQL, Redis, Docker, AWS, Git, CI/CD",
        "experience": "Senior Backend Developer at CloudScale Technologies, 2022-Present. Built FastAPI microservices, optimized SQL queries, deployed services on AWS, and designed REST APIs. Backend Developer at DataWorks, 2020-2022.",
        "education": "B.Tech in Computer Science, 2020"
    },
    {
        "file": "profile-2.pdf",
        "name": "Demo Profile 2",
        "role": "Machine Learning Engineer",
        "email": "demo@example.org",
        "location": "Hyderabad, India",
        "summary": "Machine learning engineer with 4 years of experience in NLP, Python, embeddings, and production ML systems.",
        "skills": "Python, PyTorch, scikit-learn, NLP, Transformers, RAG, embeddings, FastAPI, Docker, AWS, SQL",
        "experience": "ML Engineer at InsightAI, 2022-Present. Developed NLP pipelines, semantic search systems, embedding workflows, and RAG prototypes. Data Scientist at QuantLabs, 2020-2022.",
        "education": "M.Tech in Artificial Intelligence, 2020"
    },
    {
        "file": "profile-3.pdf",
        "name": "Demo Profile 3",
        "role": "Full Stack Developer",
        "email": "demo@example.org",
        "location": "Pune, India",
        "summary": "Full stack developer with 3 years of experience building web applications and APIs.",
        "skills": "JavaScript, React, Node.js, Express, Python, SQL, MongoDB, Docker, Git, REST APIs",
        "experience": "Software Developer at WebForge, 2023-Present. Built React dashboards and Node.js APIs. Junior Developer at AppWorks, 2021-2023.",
        "education": "B.E. in Information Technology, 2021"
    },
    {
        "file": "profile-4.pdf",
        "name": "Demo Profile 4",
        "role": "Data Analyst",
        "email": "demo@example.org",
        "location": "Chennai, India",
        "summary": "Data analyst with 3 years of experience in SQL, Python, reporting, and business analytics.",
        "skills": "SQL, Python, Pandas, Excel, Power BI, Tableau, MySQL, PostgreSQL",
        "experience": "Data Analyst at MarketPulse, 2023-Present. Built SQL reports, dashboards, data pipelines, and business metrics. Analyst at RetailData, 2021-2023.",
        "education": "B.Sc. Statistics, 2021"
    },
    {
        "file": "profile-5.pdf",
        "name": "Demo Profile 5",
        "role": "DevOps Engineer",
        "email": "demo@example.org",
        "location": "Mumbai, India",
        "summary": "DevOps engineer with 6 years of experience in cloud infrastructure, automation, containers, and CI/CD.",
        "skills": "AWS, Azure, Docker, Kubernetes, Terraform, Jenkins, GitHub Actions, Linux, Python, Bash",
        "experience": "DevOps Lead at InfraCloud, 2021-Present. Managed AWS infrastructure, Kubernetes clusters, Terraform modules, and CI/CD pipelines. Systems Engineer at TechOps, 2018-2021.",
        "education": "B.Tech in Computer Science, 2018"
    }
]

styles = getSampleStyleSheet()

for resume in resumes:
    path = OUTPUT_DIR / resume["file"]

    doc = SimpleDocTemplate(
        str(path),
        pagesize=LETTER,
        rightMargin=54,
        leftMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    story = [
        Paragraph(resume["name"], styles["Title"]),
        Paragraph(resume["role"], styles["Heading2"]),
        Paragraph(
            f'{resume["email"]} | {resume["location"]}',
            styles["Normal"]
        ),
        Spacer(1, 0.2 * inch),

        Paragraph("Professional Summary", styles["Heading3"]),
        Paragraph(resume["summary"], styles["BodyText"]),
        Spacer(1, 0.12 * inch),

        Paragraph("Skills", styles["Heading3"]),
        Paragraph(resume["skills"], styles["BodyText"]),
        Spacer(1, 0.12 * inch),

        Paragraph("Experience", styles["Heading3"]),
        Paragraph(resume["experience"], styles["BodyText"]),
        Spacer(1, 0.12 * inch),

        Paragraph("Education", styles["Heading3"]),
        Paragraph(resume["education"], styles["BodyText"])
    ]

    doc.build(story)

    print(f"Created: {path}")

print()
print("All sample resumes created successfully.")
