// js/lessons.js — GENERATED static SQL lesson content for the pinned sidebar chapters.
// Source: www.w3schools.com/sql/*.asp (sliced offline by tools/slice-lessons.mjs). Data only.
export const CHAPTERS = [
  {
    "slug": "sql-home",
    "title": "SQL HOME"
  },
  {
    "slug": "sql-intro",
    "title": "SQL Intro"
  },
  {
    "slug": "sql-syntax",
    "title": "SQL Syntax"
  },
  {
    "slug": "sql-select",
    "title": "SQL Select"
  },
  {
    "slug": "sql-select-distinct",
    "title": "SQL Select Distinct"
  },
  {
    "slug": "sql-where",
    "title": "SQL Where"
  },
  {
    "slug": "sql-order-by",
    "title": "SQL Order By"
  },
  {
    "slug": "sql-and",
    "title": "SQL And"
  },
  {
    "slug": "sql-or",
    "title": "SQL Or"
  },
  {
    "slug": "sql-not",
    "title": "SQL Not"
  },
  {
    "slug": "sql-insert-into",
    "title": "SQL Insert Into"
  },
  {
    "slug": "sql-update",
    "title": "SQL Update"
  },
  {
    "slug": "sql-delete",
    "title": "SQL Delete"
  },
  {
    "slug": "sql-like",
    "title": "SQL Like"
  },
  {
    "slug": "sql-joins",
    "title": "SQL Joins"
  },
  {
    "slug": "sql-group-by",
    "title": "SQL Group By"
  },
  {
    "slug": "sql-having",
    "title": "SQL Having"
  },
  {
    "slug": "sql-create-table",
    "title": "SQL Create Table"
  },
  {
    "slug": "sql-data-types",
    "title": "SQL Data Types"
  },
  {
    "slug": "sql-comments",
    "title": "SQL Comments"
  }
];

export const LESSONS = {
  "sql-home": {
    "slug": "sql-home",
    "title": "SQL HOME",
    "h1": "SQL Tutorial",
    "blocks": [
      {
        "t": "p",
        "v": "SQL is a standard language for storing, manipulating and retrieving data in databases."
      },
      {
        "t": "p",
        "v": "Our SQL tutorial will teach you how to use SQL in MySQL, SQL Server, MS Access, Oracle, PostgreSQL, and more."
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers;"
      },
      {
        "t": "h2",
        "v": "SQL Exercises"
      },
      {
        "t": "h2",
        "v": "SQL Examples"
      },
      {
        "t": "p",
        "v": "Learn by examples! This tutorial supplements all explanations with clarifying examples."
      },
      {
        "t": "h2",
        "v": "SQL Quiz Test"
      },
      {
        "t": "p",
        "v": "Test your SQL skills at W3Schools!"
      },
      {
        "t": "p",
        "v": "Start SQL Quiz!"
      },
      {
        "t": "p",
        "v": "This is an optional feature. You can study at W3Schools without creating an account."
      },
      {
        "t": "h2",
        "v": "SQL References"
      },
      {
        "t": "p",
        "v": "At W3Schools you will find a complete reference for keywords and functions:"
      },
      {
        "t": "h2",
        "v": "SQL Data Types"
      },
      {
        "t": "p",
        "v": "Data types and ranges for Microsoft Access, MySQL and SQL Server."
      },
      {
        "t": "p",
        "v": "SQL Data Types"
      },
      {
        "t": "h2",
        "v": "SQL Exam - Get Your Diploma!"
      },
      {
        "t": "h2",
        "v": "Get Certified in coding"
      },
      {
        "t": "p",
        "v": "Complete the W3Schools coding course, strengthen your knowledge, and earn a certificate you can add to your CV, portfolio, and LinkedIn profile."
      }
    ]
  },
  "sql-intro": {
    "slug": "sql-intro",
    "title": "SQL Intro",
    "h1": "Introduction to SQL",
    "blocks": [
      {
        "t": "p",
        "v": "SQL is a standard language for accessing and manipulating databases."
      },
      {
        "t": "h2",
        "v": "What Can SQL do?"
      },
      {
        "t": "h2",
        "v": "SQL is a Standard - BUT...."
      },
      {
        "t": "p",
        "v": "Although SQL is an ANSI/ISO standard, there are different versions of the SQL language."
      },
      {
        "t": "p",
        "v": "However, to be compliant with the ANSI standard, they all support at least the major commands (such as SELECT, UPDATE, DELETE, INSERT, WHERE) in a similar manner."
      },
      {
        "t": "p",
        "v": "Note: Most of the SQL database programs also have their own proprietary extensions in addition to the SQL standard!"
      },
      {
        "t": "h2",
        "v": "Using SQL in Your Web Site"
      },
      {
        "t": "p",
        "v": "To build a web site that shows data from a database, you will need:"
      },
      {
        "t": "h2",
        "v": "RDBMS"
      },
      {
        "t": "p",
        "v": "RDBMS stands for Relational Database Management System."
      },
      {
        "t": "p",
        "v": "RDBMS is the basis for SQL, and for all modern database systems such as MS SQL Server, IBM DB2, Oracle, MySQL, and Microsoft Access."
      },
      {
        "t": "p",
        "v": "The data in RDBMS is stored in database objects called tables. A table is a collection of related data entries and it consists of columns and rows."
      },
      {
        "t": "p",
        "v": "Look at the \"Customers\" table:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers;"
      },
      {
        "t": "p",
        "v": "The columns in the \"Customers\" table consist of CustomerID, CustomerName, ContactName, Address, City, PostalCode and Country. A column is a vertical entity in a table."
      },
      {
        "t": "p",
        "v": "A record, also called a row, is each individual entry that exists in a table. For example, there are 91 records in the above Customers table. A record is a horizontal entity in a table."
      }
    ]
  },
  "sql-syntax": {
    "slug": "sql-syntax",
    "title": "SQL Syntax",
    "h1": "SQL Syntax",
    "blocks": [
      {
        "t": "p",
        "v": "Most of the actions you need to perform on a database are done with SQL statements."
      },
      {
        "t": "p",
        "v": "SQL statements consist of keywords that are easy to understand."
      },
      {
        "t": "p",
        "v": "The following SQL statement selects all records from the table named \"Customers\":"
      },
      {
        "t": "p",
        "v": "Select all records from the Customers table:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers;"
      },
      {
        "t": "p",
        "v": "In this tutorial we will teach you all about the different SQL statements."
      },
      {
        "t": "h2",
        "v": "Database Tables"
      },
      {
        "t": "p",
        "v": "A database most often contains one or more tables. Each table is identified by a name (e.g. \"Customers\" or \"Orders\"), and contain records (rows) with data."
      },
      {
        "t": "p",
        "v": "In this tutorial we will use the well-known Northwind sample database (included in MS Access and MS SQL Server)."
      },
      {
        "t": "p",
        "v": "Below is a selection from the Customers table used in the examples:"
      },
      {
        "t": "p",
        "v": "The table above contains five records (one for each customer) and seven columns (CustomerID, CustomerName, ContactName, Address, City, PostalCode, and Country)."
      },
      {
        "t": "h2",
        "v": "Keep in Mind That..."
      },
      {
        "t": "p",
        "v": "In this tutorial we will write all SQL keywords in upper-case."
      },
      {
        "t": "h2",
        "v": "Semicolon after SQL Statements?"
      },
      {
        "t": "p",
        "v": "Some database systems require a semicolon at the end of each SQL statement."
      },
      {
        "t": "p",
        "v": "Semicolon is the standard way to separate each SQL statement in database systems that allow more than one SQL statement to be executed in the same call to the server."
      },
      {
        "t": "p",
        "v": "In this tutorial, we will use semicolon at the end of each SQL statement."
      },
      {
        "t": "h2",
        "v": "Some of The Most Important SQL Commands"
      }
    ]
  },
  "sql-select": {
    "slug": "sql-select",
    "title": "SQL Select",
    "h1": "SQL SELECT Statement",
    "blocks": [
      {
        "t": "p",
        "v": "The SELECT statement is used to select data from a database."
      },
      {
        "t": "p",
        "v": "Return data from the Customers table:"
      },
      {
        "t": "code",
        "v": "SELECT CustomerName, City FROM Customers;"
      },
      {
        "t": "h2",
        "v": "SELECT Syntax"
      },
      {
        "t": "p",
        "v": "SELECT column1, column2, ... FROM table_name;"
      },
      {
        "t": "p",
        "v": "Here, column1, column2, ... are the column names in the table you want to select data from."
      },
      {
        "t": "p",
        "v": "The table_name represents the name of the table you want to select data from."
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the Customers table used in the examples:"
      },
      {
        "t": "h2",
        "v": "Select ALL Columns"
      },
      {
        "t": "p",
        "v": "To select ALL columns, without specifying every column name, use the SELECT * syntax:"
      },
      {
        "t": "p",
        "v": "Select ALL columns from the \"Customers\" table:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers;"
      }
    ]
  },
  "sql-select-distinct": {
    "slug": "sql-select-distinct",
    "title": "SQL Select Distinct",
    "h1": "SQL SELECT DISTINCT Statement",
    "blocks": [
      {
        "t": "p",
        "v": "The SELECT DISTINCT statement is used to return only distinct (unique) values."
      },
      {
        "t": "p",
        "v": "In a table, a column may contain several duplicate values - and sometimes you want to list only the unique values."
      },
      {
        "t": "p",
        "v": "Select all the distinct (unique) countries from the \"Customers\" table:"
      },
      {
        "t": "code",
        "v": "SELECT DISTINCT Country FROM Customers;"
      },
      {
        "t": "h2",
        "v": "SELECT DISTINCT Syntax"
      },
      {
        "t": "p",
        "v": "SELECT DISTINCT column1, column2, ... FROM table_name;"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the Customers table used in the examples:"
      },
      {
        "t": "h2",
        "v": "SELECT Example Without DISTINCT"
      },
      {
        "t": "p",
        "v": "If you omit the DISTINCT keyword, the SQL statement returns the \"Country\" value from all the records of the \"Customers\" table:"
      },
      {
        "t": "code",
        "v": "SELECT Country FROM Customers;"
      },
      {
        "t": "h2",
        "v": "Count Distinct Values"
      },
      {
        "t": "p",
        "v": "By using the COUNT() function with the DISTINCT keyword, we can count the number of unique countries."
      },
      {
        "t": "code",
        "v": "SELECT COUNT(DISTINCT Country) FROM Customers;"
      },
      {
        "t": "p",
        "v": "Note: The COUNT(DISTINCT column_name) is not supported in Microsoft Access databases."
      },
      {
        "t": "p",
        "v": "Here is a workaround for MS Access:"
      },
      {
        "t": "p",
        "v": "You will learn more about the COUNT() function later in this tutorial."
      }
    ]
  },
  "sql-where": {
    "slug": "sql-where",
    "title": "SQL Where",
    "h1": "SQL WHERE Clause",
    "blocks": [
      {
        "t": "p",
        "v": "The WHERE clause is used to filter records."
      },
      {
        "t": "p",
        "v": "The WHERE clause is used to extract only those records that fulfill a specific condition."
      },
      {
        "t": "p",
        "v": "Here we select all customers from Mexico:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\nWHERE Country = 'Mexico';"
      },
      {
        "t": "h2",
        "v": "WHERE Syntax"
      },
      {
        "t": "p",
        "v": "SELECT column1, column2, ... FROM table_name WHERE condition;"
      },
      {
        "t": "p",
        "v": "Note: The WHERE clause is not only used in SELECT statements, it is also used in UPDATE, DELETE, etc."
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the Customers table used in the examples:"
      },
      {
        "t": "h2",
        "v": "Text Fields vs. Numeric Fields"
      },
      {
        "t": "p",
        "v": "SQL requires single quotes around text values (most database systems will also allow double quotes)."
      },
      {
        "t": "p",
        "v": "However, numeric fields should not be enclosed in quotes:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\n WHERE CustomerID = 1;"
      },
      {
        "t": "h2",
        "v": "Operators in The WHERE Clause"
      },
      {
        "t": "p",
        "v": "You can use other operators than the = operator to filter the search."
      },
      {
        "t": "p",
        "v": "Select all customers with a CustomerID greater than 80:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\n WHERE CustomerID > 80;"
      },
      {
        "t": "p",
        "v": "The following operators can be used in the WHERE clause:"
      }
    ]
  },
  "sql-order-by": {
    "slug": "sql-order-by",
    "title": "SQL Order By",
    "h1": "SQL ORDER BY Keyword",
    "blocks": [
      {
        "t": "p",
        "v": "The ORDER BY keyword is used to sort the result-set in ascending or descending order."
      },
      {
        "t": "p",
        "v": "The ORDER BY keyword sorts the result-set in ascending order (ASC) by default."
      },
      {
        "t": "p",
        "v": "Sort the products from lowest to highest price:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Products\n ORDER BY Price;"
      },
      {
        "t": "h2",
        "v": "ORDER BY Syntax"
      },
      {
        "t": "p",
        "v": "SELECT column1, column2, ... FROM table_name ORDER BY column1, column2, ... ASC|DESC;"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the Products table used in the examples:"
      },
      {
        "t": "h2",
        "v": "ORDER BY DESC"
      },
      {
        "t": "p",
        "v": "To sort the records in descending order, use the DESC keyword."
      },
      {
        "t": "p",
        "v": "Sort the products from highest to lowest price:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Products\n ORDER BY Price DESC;"
      },
      {
        "t": "h2",
        "v": "Order Alphabetically"
      },
      {
        "t": "p",
        "v": "For string values, the ORDER BY keyword will sort the values in the column alphabetically:"
      },
      {
        "t": "p",
        "v": "Sort the ProductName column in alphabetically order:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Products\n ORDER BY ProductName;"
      },
      {
        "t": "h2",
        "v": "Alphabetically DESC"
      },
      {
        "t": "p",
        "v": "To sort the text values in a column in a descending order, use the DESC keyword:"
      },
      {
        "t": "p",
        "v": "Sort the ProductName column in descending alphabetically order:"
      },
      {
        "t": "h2",
        "v": "ORDER BY Several Columns"
      },
      {
        "t": "p",
        "v": "The following SQL statement selects all customers from the \"Customers\" table - and sorts it by the \"Country\" and the \"CustomerName\" column."
      },
      {
        "t": "p",
        "v": "This means that it sorts it first by Country, and if some records have the same Country, it sorts them by CustomerName:"
      },
      {
        "t": "h2",
        "v": "Combine ASC and DESC"
      },
      {
        "t": "p",
        "v": "The following SQL statement selects all customers from the \"Customers\" table, and sorts it ASCENDING by the \"Country\" and DESCENDING by the \"CustomerName\" column:"
      }
    ]
  },
  "sql-and": {
    "slug": "sql-and",
    "title": "SQL And",
    "h1": "SQL AND Operator",
    "blocks": [
      {
        "t": "p",
        "v": "The WHERE clause can contain one or many AND operators."
      },
      {
        "t": "p",
        "v": "The AND operator is used to filter records based on more than one condition."
      },
      {
        "t": "p",
        "v": "Note: The AND operator displays a record if all the conditions are TRUE."
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers from Spain that starts with the letter 'G':"
      },
      {
        "t": "code",
        "v": "SELECT *\n FROM Customers\n WHERE Country = 'Spain' AND CustomerName LIKE 'G%';"
      },
      {
        "t": "h2",
        "v": "AND Syntax"
      },
      {
        "t": "p",
        "v": "SELECT column1, column2, ... FROM table_name WHERE condition1 AND condition2 AND condition3 ...;"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the Customers table used in the examples:"
      },
      {
        "t": "h2",
        "v": "All Conditions Must Be True"
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers where Country is \"Brazil\" AND City is \"Rio de Janeiro\" AND CustomerID is higher than 50:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM CustomersWHERE Country = 'Brazil'AND City = 'Rio de \n  Janeiro'AND CustomerID > 50;"
      },
      {
        "t": "h2",
        "v": "AND vs. OR"
      },
      {
        "t": "p",
        "v": "The AND operator displays a record if all the conditions are TRUE."
      },
      {
        "t": "p",
        "v": "The OR operator displays a record if any of the conditions are TRUE."
      },
      {
        "t": "h2",
        "v": "Combining AND and OR"
      },
      {
        "t": "p",
        "v": "You can also combine AND and OR operators."
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers from Spain that starts with a \"G\" or an \"R\" (make sure to use parenthesis to get the correct result):"
      },
      {
        "t": "p",
        "v": "Select all Spanish customers that starts with either \"G\" or \"R\":"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\n WHERE Country = 'Spain'\n AND (CustomerName LIKE 'G%' OR CustomerName LIKE 'R%');"
      },
      {
        "t": "p",
        "v": "Without parenthesis, the SQL above will return all customers from Spain that starts with a \"G\", plus all customers that starts with an \"R\", regardless of the country value:"
      }
    ]
  },
  "sql-or": {
    "slug": "sql-or",
    "title": "SQL Or",
    "h1": "SQL OR Operator",
    "blocks": [
      {
        "t": "p",
        "v": "The WHERE clause can contain one or more OR operators."
      },
      {
        "t": "p",
        "v": "The OR operator is used to filter records based on more than one condition."
      },
      {
        "t": "p",
        "v": "Note: The OR operator displays a record if any of the conditions are TRUE."
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers from Germany OR Spain:"
      },
      {
        "t": "p",
        "v": "Select all customers where Country is \"Germany\" OR \"Spain\":"
      },
      {
        "t": "code",
        "v": "SELECT *\n FROM Customers\n WHERE Country = 'Germany' OR Country = 'Spain';"
      },
      {
        "t": "h2",
        "v": "OR Syntax"
      },
      {
        "t": "p",
        "v": "SELECT column1, column2, ... FROM table_name WHERE condition1 OR condition2 OR condition3 ...;"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the Customers table used in the examples:"
      },
      {
        "t": "h2",
        "v": "At Least One Condition Must Be True"
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers where City is \"Berlin\", OR CustomerName starts with the letter \"G\", OR Country is \"Norway\":"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\n WHERE City = 'Berlin'\n OR CustomerName LIKE 'G%'\n OR Country = 'Norway';"
      },
      {
        "t": "h2",
        "v": "AND vs. OR"
      },
      {
        "t": "p",
        "v": "The AND operator displays a record if all the conditions are TRUE."
      },
      {
        "t": "p",
        "v": "The OR operator displays a record if any of the conditions are TRUE."
      },
      {
        "t": "h2",
        "v": "Combining AND and OR"
      },
      {
        "t": "p",
        "v": "You can also combine AND and OR operators."
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers from Spain that starts with a \"G\" or an \"R\" (make sure to use parenthesis to get the correct result):"
      },
      {
        "t": "p",
        "v": "Select all Spanish customers that starts with either \"G\" or \"R\":"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\n WHERE Country = 'Spain'\n AND (CustomerName LIKE 'G%' OR CustomerName LIKE 'R%');"
      },
      {
        "t": "p",
        "v": "Without parenthesis, the SQL above will return all customers from Spain that starts with a \"G\", plus all customers that starts with an \"R\", regardless of the country value:"
      }
    ]
  },
  "sql-not": {
    "slug": "sql-not",
    "title": "SQL Not",
    "h1": "SQL NOT Operator",
    "blocks": [
      {
        "t": "p",
        "v": "The NOT operator is used in the WHERE clause to return all records that DO NOT match the specified criteria. It reverses the result of a condition from true to false and vice-versa."
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers that are NOT from Spain:"
      },
      {
        "t": "p",
        "v": "Select only the customers that are NOT from Spain:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\n WHERE NOT Country = 'Spain';"
      },
      {
        "t": "p",
        "v": "In the example above, the NOT operator is used in combination with the = operator."
      },
      {
        "t": "p",
        "v": "The NOT operator is also used in combination with other operators to exclude data, such as:"
      },
      {
        "t": "h2",
        "v": "NOT Syntax"
      },
      {
        "t": "p",
        "v": "SELECT column1, column2, ... FROM table_name WHERE NOT condition;"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the Customers table used in the examples:"
      },
      {
        "t": "h2",
        "v": "The NOT LIKE Operator"
      },
      {
        "t": "p",
        "v": "The NOT LIKE operator is used in the WHERE clause to exclude rows that match a specified character pattern."
      },
      {
        "t": "p",
        "v": "There are two wildcards often used in conjunction with the NOT LIKE operator:"
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers that do NOT start with the letter \"A\":"
      },
      {
        "t": "p",
        "v": "Select customers that does not start with the letter 'A':"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\n WHERE CustomerName NOT LIKE 'A%';"
      },
      {
        "t": "h2",
        "v": "The NOT BETWEEN Operator"
      },
      {
        "t": "p",
        "v": "The NOT BETWEEN operator is used in the WHERE clause to select rows where a value falls outside a specified inclusive range."
      },
      {
        "t": "p",
        "v": "The NOT BETWEEN operator can be used with numeric, text, or date values."
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers with a CustomerID NOT between 10 and 60:"
      },
      {
        "t": "p",
        "v": "Select customers with a customerID not between 10 and 60:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\n WHERE CustomerID NOT BETWEEN 10 AND 60;"
      },
      {
        "t": "h2",
        "v": "The NOT IN Operator"
      },
      {
        "t": "p",
        "v": "The NOT IN operator is used in the WHERE clause to exclude rows that match any value in a specified list or a subquery result set."
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers with City NOT IN \"Paris\" or \"London\":"
      },
      {
        "t": "p",
        "v": "Select customers that are not from Paris or London:"
      },
      {
        "t": "h2",
        "v": "NOT Greater Than"
      },
      {
        "t": "p",
        "v": "The \"NOT Greater Than\" condition is expressed with the NOT operator in conjunction with the standard greater than or equal to (>=) operator."
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers with a CustomerID not greater than 50:"
      },
      {
        "t": "p",
        "v": "Select customers with a CustomerId not greater than 50:"
      },
      {
        "t": "h2",
        "v": "NOT Less Than"
      },
      {
        "t": "p",
        "v": "The \"NOT Less Than\" condition is expressed with the NOT operator in conjunction with the standard less than or equal to (<=) operator."
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers with a CustomerID not less than 50:"
      },
      {
        "t": "p",
        "v": "Select customers with a CustomerID not less than 50:"
      }
    ]
  },
  "sql-insert-into": {
    "slug": "sql-insert-into",
    "title": "SQL Insert Into",
    "h1": "SQL INSERT INTO Statement",
    "blocks": [
      {
        "t": "p",
        "v": "The INSERT INTO statement is used to insert new records in a table."
      },
      {
        "t": "p",
        "v": "It is possible to write the INSERT INTO statement in two ways:"
      },
      {
        "t": "p",
        "v": "Specify both the column names and the values to be inserted:"
      },
      {
        "t": "p",
        "v": "INSERT INTO table_name (column1, column2, column3, ...) VALUES (value1, value2, value3, ...);"
      },
      {
        "t": "p",
        "v": "If you insert values for ALL the columns of the table, you can omit the column names."
      },
      {
        "t": "p",
        "v": "However, the order of the values must be in the same order as the columns in the table:"
      },
      {
        "t": "p",
        "v": "INSERT INTO table_name VALUES (value1, value2, value3, ...);"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the Customers table used in the examples:"
      },
      {
        "t": "h2",
        "v": "INSERT INTO Example"
      },
      {
        "t": "p",
        "v": "The following SQL inserts a new record in the \"Customers\" table:"
      },
      {
        "t": "code",
        "v": "INSERT INTO Customers (CustomerName, ContactName, Address, City, PostalCode, Country)\n    VALUES ('Cardinal', 'Tom B. Erichsen', 'Skagen 21', 'Stavanger', '4006', 'Norway');"
      },
      {
        "t": "p",
        "v": "The last record in the \"Customers\" table will now look like this:"
      },
      {
        "t": "p",
        "v": "Notice that we did not insert any number into the CustomerID field!"
      },
      {
        "t": "p",
        "v": "The CustomerID column is an auto-increment field and will be automatically generated when a new record is inserted."
      },
      {
        "t": "h2",
        "v": "Insert Without Column Names"
      },
      {
        "t": "p",
        "v": "If you insert values for ALL the columns of the table, you can omit the column names."
      },
      {
        "t": "p",
        "v": "The values must be in the same order as the columns in the table. For the CustomerID column we insert NULL, and the database generates the number automatically:"
      },
      {
        "t": "code",
        "v": "INSERT INTO Customers\n    VALUES (NULL, 'Cardinal', 'Tom B. Erichsen', 'Skagen 21', 'Stavanger', '4006', 'Norway');"
      },
      {
        "t": "p",
        "v": "The new record looks the same as in the example above."
      },
      {
        "t": "h2",
        "v": "Insert Data Only in Specific Columns"
      },
      {
        "t": "p",
        "v": "Here we insert values only in some specific columns of the table."
      },
      {
        "t": "p",
        "v": "The following SQL inserts a new record - but only inserts data in the \"CustomerName\", \"City\", and \"Country\" columns (CustomerID will be updated automatically):"
      },
      {
        "t": "code",
        "v": "INSERT INTO Customers (CustomerName, City, Country)\nVALUES ('Cardinal', 'Stavanger', 'Norway');"
      },
      {
        "t": "p",
        "v": "The last record in the \"Customers\" table will now look like this:"
      },
      {
        "t": "h2",
        "v": "Insert Multiple Rows"
      },
      {
        "t": "p",
        "v": "To insert multiple rows of data, we use the same INSERT INTO statement, but with multiple values:"
      },
      {
        "t": "p",
        "v": "The following SQL inserts three new records in the \"Customers\" table:"
      },
      {
        "t": "p",
        "v": "Note: Make sure you separate each set of values with a comma ,."
      },
      {
        "t": "p",
        "v": "The last three records in the \"Customers\" table will now look like this:"
      }
    ]
  },
  "sql-update": {
    "slug": "sql-update",
    "title": "SQL Update",
    "h1": "SQL UPDATE Statement",
    "blocks": [
      {
        "t": "p",
        "v": "The UPDATE statement is used to update or modify one or more records in a table."
      },
      {
        "t": "p",
        "v": "UPDATE table_name SET column1 = value1, column2 = value2, ... WHERE condition;"
      },
      {
        "t": "p",
        "v": "Note: Be careful when updating records in a table! Notice the WHERE clause in the UPDATE statement. The WHERE clause specifies which record(s) that should be updated. If you omit the WHERE clause, all records in the table will be updated!"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the Customers table used in the examples:"
      },
      {
        "t": "h2",
        "v": "UPDATE Table"
      },
      {
        "t": "p",
        "v": "The following SQL updates the record with CustomerID = 1, with a new contact person AND a new city."
      },
      {
        "t": "code",
        "v": "UPDATE Customers\n SET ContactName = 'Alfred Schmidt', City= 'Frankfurt'\n WHERE CustomerID = 1;"
      },
      {
        "t": "p",
        "v": "The selection from the \"Customers\" table will now look like this:"
      },
      {
        "t": "h2",
        "v": "UPDATE Multiple Records"
      },
      {
        "t": "p",
        "v": "The WHERE clause determines which records that will be updated."
      },
      {
        "t": "p",
        "v": "The following SQL will update the ContactName to \"Juan\" for ALL records where country is \"Mexico\":"
      },
      {
        "t": "code",
        "v": "UPDATE Customers\nSET ContactName='Juan'\nWHERE Country='Mexico';"
      },
      {
        "t": "p",
        "v": "The selection from the \"Customers\" table will now look like this:"
      },
      {
        "t": "h2",
        "v": "Update Warning!"
      },
      {
        "t": "p",
        "v": "Be careful when updating records. If you omit the WHERE clause, ALL records will be updated!"
      },
      {
        "t": "p",
        "v": "The following SQL will update the ContactName to \"Juan\" for ALL records:"
      },
      {
        "t": "code",
        "v": "UPDATE Customers\nSET ContactName='Juan';"
      },
      {
        "t": "p",
        "v": "The selection from the \"Customers\" table will now look like this:"
      }
    ]
  },
  "sql-delete": {
    "slug": "sql-delete",
    "title": "SQL Delete",
    "h1": "SQL DELETE Statement",
    "blocks": [
      {
        "t": "p",
        "v": "The DELETE statement is used to delete existing records in a table."
      },
      {
        "t": "p",
        "v": "DELETE FROM table_name WHERE condition;"
      },
      {
        "t": "p",
        "v": "Note: Be careful when deleting records in a table! Notice the WHERE clause in the DELETE statement. The WHERE clause specifies which record(s) should be deleted. If you omit the WHERE clause, all records in the table will be deleted!"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the Customers table used in the examples:"
      },
      {
        "t": "h2",
        "v": "SQL DELETE Example"
      },
      {
        "t": "p",
        "v": "The following SQL deletes the customer \"Alfreds Futterkiste\" from the \"Customers\" table:"
      },
      {
        "t": "code",
        "v": "DELETE FROM Customers\n WHERE CustomerName='Alfreds Futterkiste';"
      },
      {
        "t": "p",
        "v": "The selection from the \"Customers\" table will now look like this:"
      },
      {
        "t": "h2",
        "v": "Delete All Records"
      },
      {
        "t": "p",
        "v": "It is possible to delete all records in a table, without deleting the table. This means that the table structure, attributes, and indexes will be intact."
      },
      {
        "t": "p",
        "v": "DELETE FROM table_name;"
      },
      {
        "t": "p",
        "v": "The following SQL deletes ALL records in the \"Customers\" table, without deleting the table:"
      },
      {
        "t": "code",
        "v": "DELETE FROM Customers;"
      },
      {
        "t": "h2",
        "v": "Delete a Table"
      },
      {
        "t": "p",
        "v": "To delete the table completely, use the DROP TABLE statement:"
      },
      {
        "t": "p",
        "v": "DROP TABLE table_name;"
      },
      {
        "t": "p",
        "v": "The following SQL drops the entire \"Customers\" table:"
      },
      {
        "t": "p",
        "v": "Delete entire \"Customers\" table:"
      },
      {
        "t": "code",
        "v": "DROP TABLE Customers;"
      }
    ]
  },
  "sql-like": {
    "slug": "sql-like",
    "title": "SQL Like",
    "h1": "SQL LIKE Operator",
    "blocks": [
      {
        "t": "p",
        "v": "The LIKE operator is used in a WHERE clause to search for a specified pattern within a column's text data."
      },
      {
        "t": "p",
        "v": "There are two wildcards often used in conjunction with the LIKE operator:"
      },
      {
        "t": "p",
        "v": "The following SQL selects all customers that starts with the letter \"a\":"
      },
      {
        "t": "p",
        "v": "Select all customers that starts with the letter \"a\":"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\n WHERE CustomerName LIKE 'a%';"
      },
      {
        "t": "h2",
        "v": "Syntax"
      },
      {
        "t": "p",
        "v": "SELECT column1, column2, ... FROM table_name WHERE columnN LIKE pattern;"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the Customers table used in the examples:"
      },
      {
        "t": "h2",
        "v": "The % Wildcard"
      },
      {
        "t": "p",
        "v": "The % wildcard represents any number of characters, even zero characters."
      },
      {
        "t": "p",
        "v": "Return all customers from a City that contains the character sequence 'on':"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\n WHERE city LIKE '%on%';"
      },
      {
        "t": "h2",
        "v": "The _ Wildcard"
      },
      {
        "t": "p",
        "v": "The _ wildcard represents one single character."
      },
      {
        "t": "p",
        "v": "It can be any character or number, but each _ represents one, and only one, character."
      },
      {
        "t": "p",
        "v": "Return all customers from a City that starts with 'l' followed by one wildcard character, then 'nd' and then two wildcard characters:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers\n WHERE city LIKE 'l_nd__';"
      },
      {
        "t": "h2",
        "v": "Starts With"
      },
      {
        "t": "p",
        "v": "To return records that starts with a specific letter or phrase, add the % at the end of the letter or phrase."
      },
      {
        "t": "p",
        "v": "Return all customers that starts with 'La':"
      },
      {
        "t": "p",
        "v": "Return all customers that starts with 'a' or starts with 'b':"
      },
      {
        "t": "h2",
        "v": "Ends With"
      },
      {
        "t": "p",
        "v": "To return records that ends with a specific letter or phrase, add the % at the beginning of the letter or phrase."
      },
      {
        "t": "p",
        "v": "Return all customers that ends with 'a':"
      },
      {
        "t": "p",
        "v": "Return all customers that starts with \"b\" and ends with \"s\":"
      },
      {
        "t": "h2",
        "v": "Contains"
      },
      {
        "t": "p",
        "v": "To return records that contains a specific letter or phrase, add the % both before and after the letter or phrase."
      },
      {
        "t": "p",
        "v": "Return all customers that contains the phrase 'or'"
      },
      {
        "t": "h2",
        "v": "Combine Wildcards"
      },
      {
        "t": "p",
        "v": "Any wildcard, like % and _ , can be used in combination with other wildcards."
      },
      {
        "t": "p",
        "v": "Return all customers that starts with \"a\" and are at least 3 characters in length:"
      },
      {
        "t": "p",
        "v": "Return all customers that have \"r\" in the second position:"
      },
      {
        "t": "h2",
        "v": "Without Wildcards"
      },
      {
        "t": "p",
        "v": "If no wildcard is specified, the phrase has to have an exact match to return a result."
      },
      {
        "t": "p",
        "v": "Return all customers from Spain:"
      }
    ]
  },
  "sql-joins": {
    "slug": "sql-joins",
    "title": "SQL Joins",
    "h1": "SQL Joins",
    "blocks": [
      {
        "t": "p",
        "v": "The JOIN clause is used to combine rows from two or more tables, based on a related column between them."
      },
      {
        "t": "p",
        "v": "Here are the different types of JOINs in SQL:"
      },
      {
        "t": "p",
        "v": "Look at an order in \"Orders\" table:"
      },
      {
        "t": "p",
        "v": "Then, look at a customer in the \"Customers\" table:"
      },
      {
        "t": "p",
        "v": "Here we see that the \"CustomerID\" column in the \"Orders\" table refers to the \"CustomerID\" in the \"Customers\" table. The relationship between the two tables above is the \"CustomerID\" column."
      },
      {
        "t": "p",
        "v": "Then, we can create the following SQL statement (that contains an INNER JOIN), that selects records that have matching values in both tables:"
      },
      {
        "t": "code",
        "v": "SELECT Orders.OrderID, Customers.CustomerName, Orders.OrderDateFROM OrdersINNER JOIN Customers ON Orders.CustomerID=Customers.CustomerID;"
      },
      {
        "t": "p",
        "v": "and it will produce something like this:"
      }
    ]
  },
  "sql-group-by": {
    "slug": "sql-group-by",
    "title": "SQL Group By",
    "h1": "SQL GROUP BY Statement",
    "blocks": [
      {
        "t": "p",
        "v": "The GROUP BY statement is used to group rows that have the same values into summary rows, like \"Find the number of customers in each country\"."
      },
      {
        "t": "p",
        "v": "The GROUP BY statement is almost always used in conjunction with aggregate functions, like COUNT(), MAX(), MIN(), SUM(), AVG(), to perform calculations on each group."
      },
      {
        "t": "code",
        "v": "SELECT column1, aggregate_function(column2), column3, ...\nFROM table_name\nWHERE condition\nGROUP BY column1, column3\nORDER BY column_name;"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the \"Customers\" table in the Northwind sample database:"
      },
      {
        "t": "h2",
        "v": "SQL GROUP BY Examples"
      },
      {
        "t": "p",
        "v": "The following SQL returns the number of customers in each country:"
      },
      {
        "t": "code",
        "v": "SELECT Country, COUNT(CustomerID) AS [Number of Customers]FROM CustomersGROUP BY Country;"
      },
      {
        "t": "p",
        "v": "The following SQL returns the number of customers in each country, sorted from high to low:"
      },
      {
        "t": "code",
        "v": "SELECT Country, COUNT(CustomerID) AS [Number of Customers]\n  FROM Customers\n  GROUP BY Country\n  ORDER BY COUNT(CustomerID) DESC;"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the \"Orders\" table in the Northwind sample database:"
      },
      {
        "t": "p",
        "v": "And a selection from the \"Shippers\" table:"
      },
      {
        "t": "h2",
        "v": "GROUP BY With JOIN Example"
      },
      {
        "t": "p",
        "v": "The following SQL returns the number of orders sent by each shipper:"
      }
    ]
  },
  "sql-having": {
    "slug": "sql-having",
    "title": "SQL Having",
    "h1": "SQL HAVING Clause",
    "blocks": [
      {
        "t": "p",
        "v": "The HAVING clause is used to filter the results of a GROUP BY query based on aggregate functions."
      },
      {
        "t": "p",
        "v": "Unlike the WHERE clause, which filters individual rows before grouping, the HAVING clause filters groups after the aggregation has been performed."
      },
      {
        "t": "code",
        "v": "SELECT column1, aggregate_function(column2), column3, ...\nFROM table_name\nWHERE condition\nGROUP BY column1, column3\nHAVING condition -- The condition on grouped data\nORDER BY column_name;"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the \"Customers\" table in the Northwind sample database:"
      },
      {
        "t": "h2",
        "v": "SQL HAVING Examples"
      },
      {
        "t": "p",
        "v": "The following SQL returns the number of customers in each country - but only include countries with more than 5 customers:"
      },
      {
        "t": "code",
        "v": "SELECT Country, COUNT(CustomerID) AS [Number of Customers]\nFROM Customers\nGROUP BY Country\nHAVING COUNT(CustomerID) > 5;"
      },
      {
        "t": "p",
        "v": "The following SQL returns the number of customers in each country, sorted from high to low (and only include countries with more than 5 customers):"
      },
      {
        "t": "code",
        "v": "SELECT Country, COUNT(CustomerID) AS [Number of Customers]\nFROM Customers\nGROUP BY Country\nHAVING COUNT(CustomerID) > 5\nORDER BY COUNT(CustomerID) DESC;"
      },
      {
        "t": "h2",
        "v": "Demo Database"
      },
      {
        "t": "p",
        "v": "Below is a selection from the \"Orders\" table in the Northwind sample database:"
      },
      {
        "t": "p",
        "v": "And a selection from the \"Employees\" table:"
      },
      {
        "t": "h2",
        "v": "More HAVING Examples"
      },
      {
        "t": "p",
        "v": "The following SQL returns the employees that have registered more than 10 orders:"
      },
      {
        "t": "p",
        "v": "The following SQL returns if the employees \"Davolio\" or \"Fuller\" have registered more than 25 orders:"
      }
    ]
  },
  "sql-create-table": {
    "slug": "sql-create-table",
    "title": "SQL Create Table",
    "h1": "SQL CREATE TABLE Statement",
    "blocks": [
      {
        "t": "p",
        "v": "The CREATE TABLE statement is used to create a new table in a database."
      },
      {
        "t": "code",
        "v": "CREATE TABLE table_name (\n  column1 datatype constraint,\n  column2 datatype constraint,\n  column3 datatype constraint,\n  ....\n);"
      },
      {
        "t": "p",
        "v": "The table_name parameter specifies the name of the new table."
      },
      {
        "t": "p",
        "v": "The column1, column2, ... parameters specify the names of the columns within the table."
      },
      {
        "t": "p",
        "v": "The datatype parameter specifies the data type of each column (e.g. varchar, int, date, etc.)."
      },
      {
        "t": "p",
        "v": "The constraint parameter is optional, and specifies rules for data integrity (e.g. primary key, not null, etc.)."
      },
      {
        "t": "h2",
        "v": "CREATE TABLE Example"
      },
      {
        "t": "p",
        "v": "The following example creates a table named \"Persons\" with five columns:"
      },
      {
        "t": "code",
        "v": "CREATE TABLE Persons\n(\n  PersonID int PRIMARY KEY,\n  LastName varchar(255) NOT NULL,\n  FirstName varchar(255),\n  Address varchar(255),\n  City varchar(255)\n);"
      },
      {
        "t": "p",
        "v": "The empty \"Persons\" table will now look like this:"
      },
      {
        "t": "h2",
        "v": "Create New Table From Existing Table"
      },
      {
        "t": "p",
        "v": "The CREATE TABLE statement can also be used to create a new table that copies some/all data from an existing table."
      },
      {
        "t": "p",
        "v": "If you create a new table from an existing table, the new table will be filled with the values from the existing table."
      },
      {
        "t": "code",
        "v": "CREATE TABLE new_table ASSELECT column1, column2,...FROM \n  existing_tableWHERE ....;"
      },
      {
        "t": "p",
        "v": "The following SQL creates a new table called \"GermanCustomers\" (which is a copy of the \"Customers\" table):"
      }
    ]
  },
  "sql-data-types": {
    "slug": "sql-data-types",
    "title": "SQL Data Types",
    "h1": "SQL Data Types for MySQL, SQL Server, and MS Access",
    "blocks": [
      {
        "t": "p",
        "v": "The data type of a column defines what value the column can hold: integer, character, money, date and time, binary, and so on."
      },
      {
        "t": "p",
        "v": "Each column in a database table is required to have a name and a data type."
      },
      {
        "t": "p",
        "v": "An SQL developer must decide what type of data that will be stored inside each column when creating a table. The data type is a guideline for SQL to understand what type of data is expected inside of each column, and it also identifies how SQL will interact with the stored data."
      },
      {
        "t": "p",
        "v": "Always check the documentation! Data types might have different names in different databases. And even if the name is the same, the size and other details may be different!"
      },
      {
        "t": "h2",
        "v": "MySQL Data Types (Version 8.4)"
      },
      {
        "t": "p",
        "v": "In MySQL there are three main data types: String, Numeric, and Date and Time."
      },
      {
        "t": "h2",
        "v": "SQL Server Data Types"
      },
      {
        "t": "p",
        "v": "In SQL Server there are three main data types: String, Numeric, and Date and Time."
      },
      {
        "t": "p",
        "v": "Allows numbers from -10^38 +1 to 10^38 –1."
      },
      {
        "t": "p",
        "v": "The p parameter indicates the maximum total number of digits that can be stored (both to the left and to the right of the decimal point). p must be a value from 1 to 38. Default is 18."
      },
      {
        "t": "p",
        "v": "The s parameter indicates the maximum number of digits stored to the right of the decimal point. s must be a value from 0 to p. Default value is 0"
      },
      {
        "t": "p",
        "v": "Allows numbers from -10^38 +1 to 10^38 –1."
      },
      {
        "t": "p",
        "v": "The p parameter indicates the maximum total number of digits that can be stored (both to the left and to the right of the decimal point). p must be a value from 1 to 38. Default is 18."
      },
      {
        "t": "p",
        "v": "The s parameter indicates the maximum number of digits stored to the right of the decimal point. s must be a value from 0 to p. Default value is 0"
      },
      {
        "t": "p",
        "v": "The n parameter indicates whether the field should hold 4 or 8 bytes. float(24) holds a 4-byte field and float(53) holds an 8-byte field. Default value of n is 53."
      },
      {
        "t": "h2",
        "v": "MS Access Data Types"
      }
    ]
  },
  "sql-comments": {
    "slug": "sql-comments",
    "title": "SQL Comments",
    "h1": "SQL Comments",
    "blocks": [
      {
        "t": "p",
        "v": "Comments are used to explain SQL code, or to temporarily prevent execution of SQL code (for debugging)."
      },
      {
        "t": "p",
        "v": "Comments are ignored by the database engine."
      },
      {
        "t": "p",
        "v": "SQL supports single-line comments --, and multi-line comments /* */."
      },
      {
        "t": "p",
        "v": "Note: Comments are not supported in Microsoft Access databases."
      },
      {
        "t": "h2",
        "v": "SQL Single-line Comments"
      },
      {
        "t": "p",
        "v": "Single-line comments start with -- and continue to the end of line."
      },
      {
        "t": "p",
        "v": "Any text after -- and to the end of the line will be ignored."
      },
      {
        "t": "p",
        "v": "The following example uses a single-line comment as an explanation:"
      },
      {
        "t": "code",
        "v": "-- Selects all German \n  customers\nSELECT * FROM CustomersWHERE Country = 'Germany';"
      },
      {
        "t": "p",
        "v": "The following example uses a single-line comment to comment away the end of a line:"
      },
      {
        "t": "code",
        "v": "SELECT * FROM Customers -- WHERE City='Berlin';"
      },
      {
        "t": "p",
        "v": "The following example uses a single-line comment to temporarily prevent execution of an SQL statement:"
      },
      {
        "t": "code",
        "v": "-- SELECT * FROM Customers;\nSELECT * FROM Products;"
      },
      {
        "t": "h2",
        "v": "SQL Multi-line Comments"
      },
      {
        "t": "p",
        "v": "Multi-line comments start with /* and end with */."
      },
      {
        "t": "p",
        "v": "Any text between /* and */ will be ignored."
      },
      {
        "t": "p",
        "v": "The following example uses a multi-line comment as an explanation:"
      },
      {
        "t": "p",
        "v": "The following example uses a multi-line comment to ignore many SQL statements:"
      },
      {
        "t": "p",
        "v": "To ignore just a part of an SQL code, you can also use multi-line comment:"
      },
      {
        "t": "p",
        "v": "The following example uses a multi-line comment to ignore part of an SQL statement:"
      }
    ]
  }
};
