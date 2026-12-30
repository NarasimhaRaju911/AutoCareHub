"""
Allow PyMySQL to act as Django's MySQLdb driver.
This makes connecting Django to MySQL easy on Windows without C++ build tools.
"""
import pymysql

pymysql.install_as_MySQLdb()
