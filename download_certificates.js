/**
 * Udemy Certificate Bulk Downloader
 * 
 * Run this in your browser console while logged into Udemy.
 * It will find all your certificates and generate an HTML file
 * that lets you download them all with proper course names.
 * 
 * Instructions:
 * 1. Log in to Udemy in Chrome
 * 2. Go to your courses page
 * 3. Open console (Cmd+Option+J on Mac, Ctrl+Shift+J on Windows)
 * 4. Paste this entire script and press Enter
 * 5. Wait for it to finish
 */

(async function udemyCertificateDownloader() {
  console.log("=== Udemy Certificate Downloader ===");
  console.log("Finding all your courses...");

  // Step 1: Get ALL enrolled courses
  var page = 1;
  var allCourses = [];
  while (true) {
    var res = await fetch(
      "/api-2.0/users/me/subscribed-courses/?page=" + page + "&page_size=50&fields[course]=id,title,completion_ratio",
      { credentials: "include" }
    );
    if (!res.ok) {
      console.log("Error fetching courses page " + page + ": " + res.status);
      break;
    }
    var data = await res.json();
    allCourses = allCourses.concat(data.results);
    console.log("Fetched page " + page + " (" + allCourses.length + " courses so far)");
    if (!data.next) break;
    page++;
  }
  console.log("Total enrolled courses: " + allCourses.length);

  // Step 2: Check each course for a certificate
  console.log("Checking each course for certificates (this may take a few minutes)...");
  var certs = [];
  for (var i = 0; i < allCourses.length; i++) {
    var course = allCourses[i];
    try {
      var certRes = await fetch(
        "/api-2.0/users/me/certificates/?course=" + course.id,
        { credentials: "include" }
      );
      if (certRes.status === 503) {
        console.log("Rate limited, waiting 10 seconds...");
        await new Promise(function(r) { setTimeout(r, 10000); });
        i--; // retry this course
        continue;
      }
      if (certRes.ok) {
        var certData = await certRes.json();
        if (certData.results && certData.results.length > 0 && certData.results[0].is_ready) {
          var cert = certData.results[0];
          certs.push({
            title: course.title,
            code: cert.code,
            completionDate: cert.completion_date
          });
        }
      }
    } catch (e) {
      // skip errors
    }
    if (i % 10 === 0) {
      console.log("Checked " + (i + 1) + "/" + allCourses.length + " courses (" + certs.length + " certificates found)");
    }
    await new Promise(function(r) { setTimeout(r, 1000); });
  }

  console.log("\nFound " + certs.length + " certificates total!");

  // Step 3: Sort alphabetically
  certs.sort(function(a, b) {
    return a.title.toLowerCase().localeCompare(b.title.toLowerCase());
  });

  // Step 4: Generate HTML file
  var certDataJson = JSON.stringify(certs.map(function(c) {
    var safeTitle = c.title.replace(/[^a-zA-Z0-9 &+\-]/g, "").trim();
    return { url: "https://udemy-certificate.s3.amazonaws.com/pdf/" + c.code + ".pdf", code: c.code, title: safeTitle };
  }));

  var html = '<!DOCTYPE html>\n<html><head><title>All My Udemy Certificates</title>\n';
  html += '<style>\n';
  html += '  body { font-family: Arial, sans-serif; margin: 20px; }\n';
  html += '  table { border-collapse: collapse; width: 100%; }\n';
  html += '  th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }\n';
  html += '  th { background-color: #4CAF50; color: white; }\n';
  html += '  tr:nth-child(even) { background-color: #f2f2f2; }\n';
  html += '  button { padding: 12px 24px; font-size: 16px; cursor: pointer; margin: 10px 5px; border-radius: 5px; border: none; color: white; }\n';
  html += '  .download-btn { background-color: #4CAF50; }\n';
  html += '  .download-btn:hover { background-color: #45a049; }\n';
  html += '  .download-btn:disabled { background-color: #ccc; cursor: not-allowed; }\n';
  html += '  .rename-btn { background-color: #2196F3; }\n';
  html += '  .rename-btn:hover { background-color: #1976D2; }\n';
  html += '  #progress { margin: 10px 0; font-weight: bold; font-size: 18px; color: #333; }\n';
  html += '  .instructions { background: #f9f9f9; border: 1px solid #ddd; padding: 15px; margin: 15px 0; border-radius: 5px; }\n';
  html += '</style>\n</head><body>\n';
  html += '<h1>All My Udemy Certificates (' + certs.length + ' Total)</h1>\n';
  html += '<div class="instructions">\n';
  html += '  <strong>How to download all certificates:</strong>\n';
  html += '  <ol>\n';
  html += '    <li>Set Chrome to download PDFs: <code>chrome://settings/content/pdfDocuments</code></li>\n';
  html += '    <li>Click <strong>Step 1</strong> - allow pop-ups and multiple downloads when prompted</li>\n';
  html += '    <li>Wait for all downloads to finish</li>\n';
  html += '    <li>Click <strong>Step 2</strong> to get the rename script</li>\n';
  html += '    <li>Open Terminal, cd to downloads folder, run: <code>bash rename_certificates.sh</code></li>\n';
  html += '  </ol>\n';
  html += '</div>\n';
  html += '<button class="download-btn" id="dlBtn">Step 1: Download All PDFs</button>\n';
  html += '<button class="rename-btn" id="renameBtn">Step 2: Get Rename Script</button>\n';
  html += '<div id="progress"></div>\n';
  html += '<table><tr><th>#</th><th>Course</th><th>Completion Date</th><th>PDF</th><th>Image</th><th>Page</th></tr>\n';

  for (var j = 0; j < certs.length; j++) {
    var c = certs[j];
    var pdfUrl = "https://udemy-certificate.s3.amazonaws.com/pdf/" + c.code + ".pdf";
    var imgUrl = "https://udemy-certificate.s3.amazonaws.com/image/" + c.code + ".jpg";
    var pageUrl = window.location.origin + "/certificate/" + c.code + "/";
    var date = c.completionDate ? c.completionDate.split("T")[0] : "N/A";
    html += '<tr><td>' + (j + 1) + '</td><td>' + c.title + '</td><td>' + date + '</td>';
    html += '<td><a href="' + pdfUrl + '" target="_blank">PDF</a></td>';
    html += '<td><a href="' + imgUrl + '" target="_blank">IMG</a></td>';
    html += '<td><a href="' + pageUrl + '" target="_blank">View</a></td></tr>\n';
  }

  html += '</table>\n';
  html += '<script>\nvar certData = ' + certDataJson + ';\n\n';
  html += 'document.getElementById("dlBtn").addEventListener("click", function() {\n';
  html += '  var btn = document.getElementById("dlBtn");\n';
  html += '  if (btn.disabled) return;\n';
  html += '  btn.disabled = true;\n';
  html += '  btn.textContent = "Downloading...";\n';
  html += '  var progress = document.getElementById("progress");\n';
  html += '  var i = 0;\n';
  html += '  var total = certData.length;\n';
  html += '  function next() {\n';
  html += '    if (i >= total) {\n';
  html += '      progress.textContent = "All " + total + " downloads done! Now click Step 2.";\n';
  html += '      btn.textContent = "Downloads Complete";\n';
  html += '      return;\n';
  html += '    }\n';
  html += '    window.open(certData[i].url, "_blank");\n';
  html += '    i++;\n';
  html += '    progress.textContent = "Downloading " + i + " of " + total + "...";\n';
  html += '    setTimeout(next, 2000);\n';
  html += '  }\n';
  html += '  next();\n';
  html += '});\n\n';
  html += 'document.getElementById("renameBtn").addEventListener("click", function() {\n';
  html += '  var lines = ["#!/bin/bash", "# Run this in the folder where certificates were downloaded", "# Usage: cd /path/to/downloads && bash rename_certificates.sh", ""];\n';
  html += '  for (var j = 0; j < certData.length; j++) {\n';
  html += '    lines.push("mv \\"" + certData[j].code + ".pdf\\" \\"" + certData[j].title + ".pdf\\" 2>/dev/null");\n';
  html += '  }\n';
  html += '  lines.push("");\n';
  html += '  lines.push("echo \\"Done! All certificates renamed.\\"");\n';
  html += '  var content = lines.join("\\n");\n';
  html += '  var blob = new Blob([content], {type: "text/plain"});\n';
  html += '  var url = URL.createObjectURL(blob);\n';
  html += '  var a = document.createElement("a");\n';
  html += '  a.href = url;\n';
  html += '  a.download = "rename_certificates.sh";\n';
  html += '  document.body.appendChild(a);\n';
  html += '  a.click();\n';
  html += '  document.body.removeChild(a);\n';
  html += '  URL.revokeObjectURL(url);\n';
  html += '  document.getElementById("progress").textContent = "rename_certificates.sh saved! Run: cd /path/to/downloads && bash rename_certificates.sh";\n';
  html += '});\n';
  html += '</script>\n</body></html>';

  // Step 5: Download the HTML file
  var blob = new Blob([html], { type: "text/html" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = "all_udemy_certificates.html";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  console.log("\n=== DONE ===");
  console.log("Downloaded: all_udemy_certificates.html");
  console.log("Open it in Chrome and follow the instructions to download all PDFs.");
  console.log("Total certificates: " + certs.length);
})();
