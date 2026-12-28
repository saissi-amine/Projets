/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 22.566666666666666, "KoPercent": 77.43333333333334};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.0485, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0815, 500, 1500, "GET /api/risks (Cartographie ISO 31000)"], "isController": false}, {"data": [0.0575, 500, 1500, "POST /ml/predict (Service Intelligent)"], "isController": false}, {"data": [0.0065, 500, 1500, "GET /api/stats (Dashboard GRC+SMQ)"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 6000, 4646, 77.43333333333334, 69558.00716666675, 45, 414281, 64043.5, 135557.8, 145547.65, 300993.97, 10.8597088512057, 24.795806718562503, 0.4480831822023852], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET /api/risks (Cartographie ISO 31000)", 2000, 1533, 76.65, 68976.0420000003, 45, 414281, 45403.0, 135406.8, 145515.0, 153615.08000000002, 4.002049049113146, 10.034123799510349, 0.11680980662098994], "isController": false}, {"data": ["POST /ml/predict (Service Intelligent)", 2000, 1508, 75.4, 73856.44700000003, 46, 413504, 25038.5, 137336.2, 295702.35, 301836.57, 4.01001702252226, 8.312874936591607, 0.2803330845451939], "isController": false}, {"data": ["GET /api/stats (Dashboard GRC+SMQ)", 2000, 1605, 80.25, 65841.53250000006, 70, 303291, 68867.5, 134242.6, 137427.84999999998, 299834.42, 3.627255926482777, 8.23234778900615, 0.08954788068504356], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: org.apache.http.conn.HttpHostConnectException/Non HTTP response message: Connect to 68.221.141.129:443 [/68.221.141.129] failed: Operation timed out (Connection timed out)", 1269, 27.313818338355574, 21.15], "isController": false}, {"data": ["Non HTTP response code: javax.net.ssl.SSLException/Non HTTP response message: Couldn't kickstart handshaking", 2, 0.04304778303917348, 0.03333333333333333], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: 68.221.141.129:443 failed to respond", 144, 3.099440378820491, 2.4], "isController": false}, {"data": ["Non HTTP response code: javax.net.ssl.SSLException/Non HTTP response message: Connection reset", 16, 0.34438226431338786, 0.26666666666666666], "isController": false}, {"data": ["Non HTTP response code: java.net.NoRouteToHostException/Non HTTP response message: Host is unreachable (Host unreachable)", 1815, 39.06586310804993, 30.25], "isController": false}, {"data": ["Non HTTP response code: javax.net.ssl.SSLHandshakeException/Non HTTP response message: Remote host terminated the handshake", 1400, 30.13344812742144, 23.333333333333332], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 6000, 4646, "Non HTTP response code: java.net.NoRouteToHostException/Non HTTP response message: Host is unreachable (Host unreachable)", 1815, "Non HTTP response code: javax.net.ssl.SSLHandshakeException/Non HTTP response message: Remote host terminated the handshake", 1400, "Non HTTP response code: org.apache.http.conn.HttpHostConnectException/Non HTTP response message: Connect to 68.221.141.129:443 [/68.221.141.129] failed: Operation timed out (Connection timed out)", 1269, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: 68.221.141.129:443 failed to respond", 144, "Non HTTP response code: javax.net.ssl.SSLException/Non HTTP response message: Connection reset", 16], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["GET /api/risks (Cartographie ISO 31000)", 2000, 1533, "Non HTTP response code: java.net.NoRouteToHostException/Non HTTP response message: Host is unreachable (Host unreachable)", 650, "Non HTTP response code: javax.net.ssl.SSLHandshakeException/Non HTTP response message: Remote host terminated the handshake", 448, "Non HTTP response code: org.apache.http.conn.HttpHostConnectException/Non HTTP response message: Connect to 68.221.141.129:443 [/68.221.141.129] failed: Operation timed out (Connection timed out)", 410, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: 68.221.141.129:443 failed to respond", 21, "Non HTTP response code: javax.net.ssl.SSLException/Non HTTP response message: Connection reset", 3], "isController": false}, {"data": ["POST /ml/predict (Service Intelligent)", 2000, 1508, "Non HTTP response code: org.apache.http.conn.HttpHostConnectException/Non HTTP response message: Connect to 68.221.141.129:443 [/68.221.141.129] failed: Operation timed out (Connection timed out)", 676, "Non HTTP response code: java.net.NoRouteToHostException/Non HTTP response message: Host is unreachable (Host unreachable)", 636, "Non HTTP response code: javax.net.ssl.SSLHandshakeException/Non HTTP response message: Remote host terminated the handshake", 180, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: 68.221.141.129:443 failed to respond", 10, "Non HTTP response code: javax.net.ssl.SSLException/Non HTTP response message: Connection reset", 5], "isController": false}, {"data": ["GET /api/stats (Dashboard GRC+SMQ)", 2000, 1605, "Non HTTP response code: javax.net.ssl.SSLHandshakeException/Non HTTP response message: Remote host terminated the handshake", 772, "Non HTTP response code: java.net.NoRouteToHostException/Non HTTP response message: Host is unreachable (Host unreachable)", 529, "Non HTTP response code: org.apache.http.conn.HttpHostConnectException/Non HTTP response message: Connect to 68.221.141.129:443 [/68.221.141.129] failed: Operation timed out (Connection timed out)", 183, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: 68.221.141.129:443 failed to respond", 113, "Non HTTP response code: javax.net.ssl.SSLException/Non HTTP response message: Connection reset", 8], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
