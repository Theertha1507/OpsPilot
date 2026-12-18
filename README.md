# 

# \### Step 2 — Update AI usage documentation

# 

# Run:

# 

# ```powershell

# @'

# \# AI Usage Documentation

# 

# AI tools were used as development assistants during the creation of OpsPilot.

# 

# \## Tools Used

# 

# \- ChatGPT: Used for understanding architecture, planning features, discussing implementation approaches, debugging and reviewing code.

# \- CodeZero: Used as an AI-assisted development tool during the initial development workflow. After reaching its daily usage limit, development continued manually.

# 

# \## Areas Where AI Assistance Was Used

# 

# \- MERN application architecture and project structure

# \- Understanding authentication and JWT cookie handling

# \- Planning MongoDB schemas and API endpoints

# \- Understanding role-based authorization

# \- Frontend component structure and React Context API

# \- CSS styling and dashboard layout

# \- Debugging and resolving implementation issues

# \- Preparing project documentation

# 

# \## Development Approach

# 

# The application was implemented incrementally. AI suggestions were used as guidance, and code was reviewed and integrated during development.

# 

# The developer remains responsible for understanding, reviewing and maintaining the submitted implementation.

# '@ | Set-Content -Path ".\\docs\\AI-usage.md"

